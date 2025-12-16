import json
import time
import execjs
import requests
from config import get_requests_session
from config import _ROOT_CONF


def refresh_ms_token() -> str:
    headers = {
        "accept": "*/*",
        "accept-language": "zh-CN,zh;q=0.9",
        "cache-control": "no-cache",
        "content-type": "text/plain;charset=UTF-8",
        "origin": "https://www.doubao.com",
        "pragma": "no-cache",
        "priority": "u=1, i",
        "referer": "https://www.doubao.com/",
        "user-agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
    }
    params = {"ms_appid": _ROOT_CONF.get("MS_SDK", {}).get("MS_APPID", "497858")}
    import os
    js_path = os.path.join(os.path.dirname(__file__), 'encrypt.js')
    with open(js_path, 'r', encoding='utf-8') as file:
        js_code = file.read()
    str_data = execjs.compile(js_code).call('encryptByType', 1)
    data = {
        "magic": 538969122,
        "version": 1,
        "dataType": 8,
        "strData": str_data,
        "tspFromClient": int(time.time() * 1000),
        "ulr": 0,
    }
    data_s = json.dumps(data, separators=(',', ':'))
    token_url = _ROOT_CONF.get("MS_SDK", {}).get("TOKEN_URL", "https://mssdk.bytedance.com/web/r/token")
    r1 = get_requests_session().post(token_url, headers=headers, params=params, data=data_s)
    ms_token = r1.cookies.get("msToken")
    if not ms_token:
        return ""
    params2 = {"ms_appid": _ROOT_CONF.get("MS_SDK", {}).get("MS_APPID", "497858"), "msToken": ms_token}
    str_data2 = execjs.compile(js_code).call('encryptByType', 2)
    data2 = {
        "magic": 538969122,
        "version": 1,
        "dataType": 8,
        "strData": str_data2,
        "tspFromClient": int(time.time() * 1000),
        "ulr": 0,
    }
    data_s2 = json.dumps(data2, separators=(',', ':'))
    common_url = _ROOT_CONF.get("MS_SDK", {}).get("COMMON_URL", "https://mssdk.bytedance.com/web/common")
    r2 = get_requests_session().post(common_url, headers=headers, params=params2, data=data_s2)
    ms_token2 = r2.cookies.get("msToken")
    return ms_token2 or ms_token


