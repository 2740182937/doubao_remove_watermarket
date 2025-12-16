import json
import os
import uuid
import requests
from urllib.parse import quote
from config import build_common_headers
from config import _ROOT_CONF
from config import get_requests_session
from config import FP as CONFIG_FP


def build_query_string(params: dict) -> str:
    pairs = []
    for k, v in params.items():
        if k == "a_bogus" or v is None:
            continue
        pairs.append(f"{k}={quote(str(v), safe='')}")
    return "&".join(pairs)


def find_image_urls(obj):
    urls = []
    if isinstance(obj, dict):
        # 若当前层包含 image 结构，优先提取 image.image_ori_raw.url
        image = obj.get("image")
        if isinstance(image, dict):
            node = image.get("image_ori_raw")
            if isinstance(node, dict):
                u = node.get("url")
                if isinstance(u, str) and u.startswith("http"):
                    urls.append(u)
        # 继续递归遍历所有字段
        for _, value in obj.items():
            urls.extend(find_image_urls(value))
    elif isinstance(obj, list):
        for item in obj:
            urls.extend(find_image_urls(item))
    elif isinstance(obj, str):
        s = obj.strip()
        # 若字符串是 JSON，则继续解析
        if s.startswith("{") or s.startswith("["):
            try:
                nested = json.loads(s)
                urls.extend(find_image_urls(nested))
            except json.JSONDecodeError:
                pass
        # 明确只接收包含 image_raw 的直链
        elif s.startswith("http") and "image_raw" in s:
            urls.append(s)
    return urls


def comp_request(js_runtime, attachments: list, ms_token: str, cookies: dict):
    headers = build_common_headers()
    headers["content-type"] = "application/json"

    url = _ROOT_CONF.get("Samantha", {}).get("COMP_URL", "https://www.doubao.com/samantha/chat/completion")
    fp_val = CONFIG_FP or os.getenv("FP", "")
    params = {
        "aid": _ROOT_CONF.get("Samantha", {}).get("AID", "497858"),
        "device_id": _ROOT_CONF.get("Samantha", {}).get("DEVICE_ID", "7539861071311259136"),
        "device_platform": "web",
        "fp": fp_val,
        "language": _ROOT_CONF.get("Samantha", {}).get("LANGUAGE", "zh"),
        "pc_version": _ROOT_CONF.get("Samantha", {}).get("PC_VERSION", "2.38.1"),
        "pkg_type": "release_version",
        "real_aid": _ROOT_CONF.get("Samantha", {}).get("AID", "497858"),
        "region": _ROOT_CONF.get("Samantha", {}).get("REGION", "CN"),
        "samantha_web": "1",
        "sys_region": _ROOT_CONF.get("Samantha", {}).get("REGION", "CN"),
        "tea_uuid": _ROOT_CONF.get("Samantha", {}).get("TEA_UUID", "7540478610394891822"),
        "use-olympus-account": "1",
        "version_code": _ROOT_CONF.get("Samantha", {}).get("VERSION_CODE", "20800"),
        "web_id": _ROOT_CONF.get("Samantha", {}).get("WEB_ID", "7540478610394891822"),
        "web_tab_id": _ROOT_CONF.get("Samantha", {}).get("WEB_TAB_ID", "851f2cb0-0cfa-4ece-ad9d-d36de2bea38a"),
        #"msToken": ms_token,
    }
    # 本地 ID：每次请求生成随机值，避免被服务端关联为固定会话
    local_conversation_id = f"local_{uuid.uuid4().hex[:16]}"
    local_message_id = str(uuid.uuid4())
    data = {
        "messages": [
            {
                "content": '{"text":"去除水印"}',
                "content_type": 2001,
                "attachments": attachments,
                "references": [],
            }
        ],
        "completion_option": {
            "is_regen": False,
            "with_suggest": True,
            "need_create_conversation": True,
            "launch_stage": 1,
            "is_replace": False,
            "is_delete": False,
            "message_from": 0,
            "use_deep_think": False,
            "use_auto_cot": True,
            "resend_for_regen": False,
            "event_id": "0",
        },
        "evaluate_option": {"web_ab_params": ""},
        "conversation_id": "0",
        "local_conversation_id": local_conversation_id,
        "local_message_id": local_message_id,
    }
    data_s = json.dumps(data, separators=(",", ":"))

    # a_bogus
    ua_for_bogus = headers.get("user-agent", "")
    query_for_bogus = build_query_string(params)
    try:
        a_bogus = js_runtime.call('signABogusV3', query_for_bogus, data_s, ua_for_bogus, "")
    except Exception:
        a_bogus = ""
    if a_bogus:
        params["a_bogus"] = a_bogus

    resp = get_requests_session().post(
        url,
        headers=headers,
        cookies=cookies,
        params=params,
        data=data_s,
        stream=True,
    )
    # 注意：stream=True 不要同步读取 resp.text，以免阻塞/抛错
    urls_collected = []
    if resp.status_code == 200:
        for line in resp.iter_lines():
            if line:
                decoded_line = line.decode("utf-8")
                if decoded_line.startswith("data: "):
                    json_str_outer = decoded_line[len("data: ") :]
                    try:
                        data_outer = json.loads(json_str_outer)
                        all_urls = find_image_urls(data_outer)
                        if all_urls:
                            for u in all_urls:
                                if u not in urls_collected:
                                    urls_collected.append(u)
                    except (json.JSONDecodeError, KeyError):
                        pass
    # 只返回与输入附件数量一致的前 N 个，保证一一对应
    desired = min(len(attachments), len(urls_collected)) if isinstance(attachments, list) else len(urls_collected)
    return urls_collected[:desired]


