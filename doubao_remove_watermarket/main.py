import json
import os
import time
import sys
from datetime import datetime

import execjs
import requests
from config import get_requests_session

from config import IMAGE_EXT, PREPARE_UPLOAD_URL, build_common_headers, TTWID, SID_TT
from config import FP as CONFIG_FP
from utils import generate_custom_uuid_v1, list_images_in_dir, list_downloaded_stems, chunk_list
from imagex_client import get_upload_address, upload_to_tos, commit_image_upload
from samantha_client import comp_request
from ms_token import refresh_ms_token

def load_js_runtime(js_path: str):
    with open(js_path, "r", encoding="utf-8") as file:
        js_code = file.read()
    return execjs.compile(js_code)

ttwid = TTWID
sid_tt = SID_TT

# 用户可在此处自定义 Cookie（如有需要）。
# 例如：
# USER_COOKIES = {
#     "sid_tt": sid_tt or "your_sid_tt_here",
#     "ttwid": ttwid,
# }
# 留空则使用内部默认方案。
USER_COOKIES = {}

def step_prepare_upload():
    headers = build_common_headers()
    cookies = {"ttwid": ttwid}
    if sid_tt:
        cookies["sid_tt"] = sid_tt
    url = PREPARE_UPLOAD_URL
    fp_val = CONFIG_FP or os.getenv("FP", "")
    params = {
        "aid": "497858",
        "device_id": "7539861071311259136",
        "device_platform": "web",
        "fp": fp_val,
        "language": "zh",
        "pc_version": "2.38.0",
        "pkg_type": "release_version",
        "real_aid": "497858",
        "region": "CN",
        "samantha_web": "1",
        "sys_region": "CN",
        "tea_uuid": "7540478610394891822",
        "use-olympus-account": "1",
        "version_code": "20800",
        "web_id": "7540478610394891822",
        "web_tab_id": "851f2cb0-0cfa-4ece-ad9d-d36de2bea38a",
        # "msToken": "pisQ-l7cVrV6jzIXNaxcBGNXH5j6EUa1u9ddB1YuBvBdIH3R7ewS6iZk42K0zMSTmmebbCQcl_A_EzI9UmasLepp0g_y2CX6tieqJQa0a4rujpTPf3UbEa5GzdP_yro4W7y9Jdj2fryYlxwGM5jSZWlIaormtccjunD93RB48q0l",
        # "a_bogus": "Qf45kzyjQqmRKpAbmCmFyAORXhKMNsWyEFTxbFV5eKTuOXFGHK15LNd6bOqBkUVslbkihHo78DWRTnxP0Wf612FpKmkvS8i6tG5c9zmL0qqhbMisDqguSgUzwwBCWbGLl/9yiIgRUssFIdOW9HCTABBjF/4NmRfdMr-XV/Ynx9u4-Cuc2wF/Yqw1ykvPm-KvsbW="
    }
    data = {"tenant_id": "5", "scene_id": "5", "resource_type": 2}
    data = json.dumps(data, separators=(",", ":"))
    response = get_requests_session().post(
        url, headers=headers, cookies=cookies, params=params, data=data,
    )

    upload_auth_token = response.json()["data"]["upload_auth_token"]
    token = {
        "accessKeyId": upload_auth_token["access_key"],
        "secretAccessKey": upload_auth_token["secret_key"],
        "sessionToken": upload_auth_token["session_token"],
    }
    return token


def step_get_upload_address(js_runtime, token: dict, file_path: str, image_ext: str):
    return get_upload_address(js_runtime, token, file_path, image_ext)


def step_upload_to_tos(store_uri: str, auth: str, data_bytes: bytes, crc: int):
    response = upload_to_tos(store_uri, auth, data_bytes, crc)
    if getattr(response, 'status_code', 200) >= 400:
        print(f"上传到 TOS 失败: {response.status_code} {response.text[:200] if hasattr(response, 'text') else ''}")
    return response


def step_commit_image_upload(js_runtime, token: dict, session_key: str):
    response = commit_image_upload(js_runtime, token, session_key)
    if getattr(response, 'status_code', 200) >= 400:
        print(f"提交上传失败: {response.status_code} {response.text[:200] if hasattr(response, 'text') else ''}")
    return response


def step_chat_completion_stream(js_runtime, attachments: list, ms_token: str):
    if USER_COOKIES:
        cookies = USER_COOKIES
    else:
        cookies = {"ttwid": ttwid}
        if sid_tt:
            cookies["sid_tt"] = sid_tt
    urls = comp_request(js_runtime, attachments, ms_token, cookies)
    if urls:
        return urls
    # retry with refreshed msToken
    new_ms = refresh_ms_token() or ms_token
    return comp_request(js_runtime, attachments, new_ms, cookies)

def ensure_output_dir(folder_name: str):
    out_dir = os.path.join("output", folder_name)
    os.makedirs(out_dir, exist_ok=True)
    return out_dir


def download_file(url: str, save_path: str) -> bool:
    try:
        with get_requests_session().get(url, stream=True, timeout=20) as r:
            r.raise_for_status()
            with open(save_path, 'wb') as f:
                for chunk in r.iter_content(chunk_size=8192):
                    if chunk:
                        f.write(chunk)
        return True
    except Exception as e:
        print(f"下载失败: {e}")
        return False


def main():
    js_runtime = load_js_runtime("encrypt.js")
    token = step_prepare_upload()
    token_acquired_at = time.time()

    # 输入目录名：优先命令行参数，其次环境变量 INPUT_DIR
    input_dir_name = sys.argv[1] if len(sys.argv) > 1 else os.getenv("INPUT_DIR", "temp")
    base_dir = os.path.join(os.getcwd(), input_dir_name)
    items = list_images_in_dir(base_dir)
    if not items:
        print(f"{input_dir_name} 目录下未找到可处理的图片。")
        return

    out_dir = ensure_output_dir(input_dir_name)
    # 过滤已下载的图片（按文件名去扩展比对）
    downloaded_stems = list_downloaded_stems(out_dir)
    items = [p for p in items if os.path.splitext(os.path.basename(p))[0] not in downloaded_stems]
    if not items:
        print(f"{input_dir_name} 目录下的图片均已下载，无需重复处理。")
        return
    print(f"发现 {len(items)} 张未下载图片，按 10 张一组处理...")

    # 首次获取 msToken 供第一轮请求使用
    initial_ms = refresh_ms_token() or ""

    for batch in chunk_list(items, 10):
        attachments = []
        names = []
        exts = []

        # 逐张上传（三步）并收集 StoreUri 作为 key
        for idx_in_batch, img_path in enumerate(batch, start=1):
            base_name = os.path.basename(img_path)
            name_no_ext, ext = os.path.splitext(base_name)
            image_ext = ext if ext else IMAGE_EXT
            try:
                # token 超过 1 小时自动刷新
                if time.time() - token_acquired_at >= 3600:
                    token = step_prepare_upload()
                    token_acquired_at = time.time()
                data_bytes, crc, store_uri, session_key, auth = step_get_upload_address(
                    js_runtime, token, img_path, image_ext
                )
                step_upload_to_tos(store_uri, auth, data_bytes, crc)
                step_commit_image_upload(js_runtime, token, session_key)

                # 每完成一张（3 个请求）仅在每 3 张时输出一次汇总
                if idx_in_batch % 3 == 0:
                    print(f"已上传完成本轮第 {idx_in_batch} 个图片")

                attachments.append({
                    "type": "vlm_image",
                    "identifier": generate_custom_uuid_v1(),
                    "name": base_name,
                    "key": store_uri,
                    "file_review_state": 3,
                    "file_parse_state": 3,
                    "option": {"width": 1600, "height": 1067},
                })
                names.append(base_name)
                exts.append(image_ext)
            except Exception as e:
                print(f"上传 {base_name} 失败: {e}")

        if not attachments:
            continue

        # comp 请求（带 1~10 个附件）
        urls = step_chat_completion_stream(js_runtime, attachments, initial_ms)
        if not urls:
            print("本组未解析到输出 URL，跳过下载。")
            continue

        # 下载：与原名按索引对齐
        for idx, url in enumerate(urls):
            if idx < len(names):
                name_no_ext, _ = os.path.splitext(names[idx])
                fallback_ext = exts[idx] if exts[idx] else ".jpg"
            else:
                name_no_ext = f"batch_extra_{idx}"
                fallback_ext = ".jpg"

            save_ext = os.path.splitext(url.split('?')[0])[1]
            if save_ext.lower() not in [".jpg", ".jpeg", ".png", ".webp"]:
                save_ext = fallback_ext
            save_name = f"{name_no_ext}{save_ext}"
            save_path = os.path.join(out_dir, save_name)

            if download_file(url, save_path):
                print(f"下载完成 -> {save_path}")
            else:
                print(f"下载失败 -> {save_name}")


if __name__ == "__main__":
    main()
    # 退出，避免执行下方原始脚本（保留以便对照）。不改变行为。
    raise SystemExit(0)
