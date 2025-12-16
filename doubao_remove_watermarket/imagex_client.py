import json
import requests
from config import IMAGEX_BASE_URL, TOS_UPLOAD_PREFIX, SERVICE_ID, X_STORAGE_U, build_common_headers, get_requests_session
from utils import crc32_and_size


def get_upload_address(js_runtime, token: dict, file_path: str, image_ext: str):
    data_bytes, crc, size = crc32_and_size(file_path)
    url = IMAGEX_BASE_URL
    headers = build_common_headers()
    result = js_runtime.call("get_authorization", token, str(size), image_ext)
    headers["x-amz-date"] = result["time"]
    headers["x-amz-security-token"] = token["sessionToken"]
    headers["authorization"] = result["authorization"]
    params = result["params"]
    response = get_requests_session().get(url, headers=headers, params=params)
    store_infos = response.json()["Result"]["UploadAddress"]["StoreInfos"][0]
    session_key = response.json()["Result"]["InnerUploadAddress"]["UploadNodes"][0]["SessionKey"]
    store_uri = store_infos["StoreUri"]
    auth = store_infos["Auth"]
    return data_bytes, crc, store_uri, session_key, auth


def upload_to_tos(store_uri: str, auth: str, data_bytes: bytes, crc: int):
    headers = build_common_headers()
    headers["authorization"] = auth
    headers["x-storage-u"] = X_STORAGE_U
    headers["content-crc32"] = format(crc, "x")
    url = TOS_UPLOAD_PREFIX + store_uri
    return get_requests_session().post(url=url, headers=headers, data=data_bytes)


def commit_image_upload(js_runtime, token: dict, session_key: str):
    url = IMAGEX_BASE_URL
    params = {
        "Action": "CommitImageUpload",
        "Version": "2018-08-01",
        "ServiceId": SERVICE_ID,
    }
    data = {"SessionKey": session_key}
    result = js_runtime.call("get_authorization2", token, data)
    headers = build_common_headers()
    headers["x-amz-date"] = result["time"]
    headers["x-amz-security-token"] = token["sessionToken"]
    headers["authorization"] = result["authorization"]
    headers["x-amz-content-sha256"] = result["x-amz-content-sha256"]
    data = json.dumps(data, separators=(",", ":"))
    return get_requests_session().post(url, headers=headers, params=params, data=data)


