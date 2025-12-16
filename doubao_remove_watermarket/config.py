import os
import json
import requests


def _load_root_config():
    # 仅从 db/config.json 读取（更简单）
    db_local_path = os.path.join(os.path.dirname(__file__), "config.json")
    if os.path.isfile(db_local_path):
        try:
            with open(db_local_path, "r", encoding="utf-8") as f:
                return json.load(f)
        except Exception:
            return {}
    return {}


_ROOT_CONF = _load_root_config()


def _get(key: str, default):
    return _ROOT_CONF.get(key, default)


# 常量（支持通过根目录 db_config.json 覆盖）
IMAGE_EXT = _get("IMAGE_EXT", ".jpg")
IMAGEX_BASE_URL = _get("IMAGEX_BASE_URL", "https://imagex.bytedanceapi.com/")
PREPARE_UPLOAD_URL = _get("PREPARE_UPLOAD_URL", "https://www.doubao.com/alice/resource/prepare_upload")
TOS_UPLOAD_PREFIX = _get("TOS_UPLOAD_PREFIX", "https://tos-d-ct-lf.snssdk.com/upload/v1/")
SERVICE_ID = _get("SERVICE_ID", "a9rns2rl98")
X_STORAGE_U = _get("X_STORAGE_U", "2628267459757481")

# Cookie 相关（可由配置覆盖）
SID_TT = _get("SID_TT", "")

# 固定 ttwid（可由配置覆盖）
TTWID = _get("TTWID", "1%7CKHlsQCUeCbJm7FT13LbhJyEwK2fH6YUfYYtPckOtufE%7C1758869155%7C82547ace8e99cd252f3c0272d71547d06cb3bce170635f935118a58dc2ae4e8d")


# 浏览器指纹 fp（请在此处填写，从网页请求中复制 verify_ 开头的值）
FP = "verify_mg0pt1of_c5pidLiG_hhqq_4H3R_8Yrm_RWECDyRN2syG"


def build_common_headers():
    return {
        "accept": "application/json, text/plain, */*",
        "accept-language": "zh-CN,zh;q=0.9",
        "agw-js-conv": "str",
        "cache-control": "no-cache",
        "content-type": "application/json",
        "origin": "https://www.doubao.com",
        "pragma": "no-cache",
        "priority": "u=1, i",
        "referer": "https://www.doubao.com/chat/",
        "user-agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
    }


def get_proxies_for_requests():
    # 若配置中提供 PROXIES（同 requests 结构），则返回该对象；
    # 否则返回空字典以禁用环境代理（不读取 HTTP(S)_PROXY）。
    proxies = _ROOT_CONF.get("PROXIES")
    if isinstance(proxies, dict):
        return proxies
    return {}


_SESSION = None


def get_requests_session():
    global _SESSION
    if _SESSION is not None:
        return _SESSION
    session = requests.Session()
    # 禁用环境代理变量（HTTP_PROXY/HTTPS_PROXY 等）
    session.trust_env = False
    # 应用配置代理；若无则显式置空，确保不走代理
    proxies = get_proxies_for_requests()
    session.proxies = proxies if isinstance(proxies, dict) else {}
    _SESSION = session
    return _SESSION

