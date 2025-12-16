## 图片去水印批处理系统

### 文件说明
- `main.py`: 入口脚本。读取输入目录、批量上传图片、发起 comp 请求、下载结果；支持 token 自动刷新、日志节流、输入输出同名目录。
- `config.py`: 常量与通用请求头（ImageX/服务端地址、`TTWID` 等），支持从 `db/config.json` 读取覆盖。
- `config.json`: db 的本地配置文件（可选，存在时覆盖默认常量）。
- `utils.py`: 工具函数（UUID、CRC32/尺寸、目录扫描、分批切片等）。
- `imagex_client.py`: ImageX 三步上传流程（Apply/Upload/Commit）。
- `samantha_client.py`: Samantha comp 请求与流式结果解析（从返回中提取去水印图片 URL）。
- `ms_token.py`: msToken 刷新逻辑（mssdk 两段交互）。
- `encrypt.js`: JS 加密/签名集合（`encryptByType` 系列、`signABogusV3` 完整移植）。

### 运行环境
- Python 3.9+
- 依赖：`pip install requests PyExecJS`
- Node 可用（`execjs` 调用 `encrypt.js`），并确保 `crypto-js` 可用（如系统 Node 环境已全局可用或由 `execjs` 绑定环境支持）。

### 快速开始
1) 将待处理图片放入某个目录（如 `level3/`）。
2) 运行脚本（支持传入目录名或环境变量）：
   - 指定目录参数：
     - `python main.py level3`
   - 或使用环境变量：
     - `INPUT_DIR=level3 python main.py`
3) 输出将保存至 `output/同名目录/`，文件名与原图一致（扩展名按 URL 或原图修正）。

### 配置 `db/config.json`
当你需要修改服务端地址、TTWID 或上传相关参数时，可在 `db/` 目录下新增 `config.json`，示例：
```json
{
  "IMAGE_EXT": ".jpg",
  "IMAGEX_BASE_URL": "https://imagex.bytedanceapi.com/",
  "PREPARE_UPLOAD_URL": "https://www.doubao.com/alice/resource/prepare_upload",
  "TOS_UPLOAD_PREFIX": "https://tos-d-ct-lf.snssdk.com/upload/v1/",
  "SERVICE_ID": "a9rns2rl98",
  "X_STORAGE_U": "2628267459757481",
  "SID_TT": "你的 sid_tt",
  "TTWID": "你的 ttwid",
  "Samantha": {
    "COMP_URL": "https://www.doubao.com/samantha/chat/completion",
    "AID": "497858",
    "DEVICE_ID": "7539861071311259136",
    "PC_VERSION": "2.32.2",
    "VERSION_CODE": "20800",
    "WEB_ID": "7540478610394891822",
    "TEA_UUID": "7540478610394891822",
    "WEB_TAB_ID": "c23c76a2-bf18-49da-a9e6-11b4c04c85f5",
    "REGION": "CN",
    "LANGUAGE": "zh"
  },
  "MS_SDK": {
    "MS_APPID": "497858",
    "TOKEN_URL": "https://mssdk.bytedance.com/web/r/token",
    "COMMON_URL": "https://mssdk.bytedance.com/web/common"
  },
  "PROXIES": null
}
```
说明：
- 若不提供 `config.json`，程序使用 `config.py` 中的默认值。
- 仅需覆盖你想修改的项，未提供的键会回退到默认值。

### 设置 fp（最清晰的位置）
- 请直接在 `db/config.py` 顶部附近找到并填写：
  ```python
  # 浏览器指纹 fp（请在此处填写，从网页请求中复制 verify_ 开头的值）
  FP = "verify_xxx..."
  ```
- 或者用命令行/环境变量临时覆盖（不改代码）：
  - 环境变量：`FP="verify_xxx..." python db/main.py temp`
- 推荐优先在 `config.py` 的 `FP` 处维护，位置固定、最直观。

#### 代理（PROXIES）
- 当 `PROXIES` 为 `null` 或未提供时，所有网络请求会显式禁用环境代理。
- 如需指定代理，按 requests 标准格式填写，例如：
```json
{
  "PROXIES": {
    "http": "http://127.0.0.1:7890",
    "https": "http://127.0.0.1:7890"
  }
}
```

### 输入/输出目录约定
- 输入目录名 = 输出目录名（输出位于 `output/<输入目录名>`）。
- 未传参数且未设置环境变量时，默认处理 `level3`。

### Cookie 配置（简洁入口）
- 默认：当 `USER_COOKIES` 为空时，程序会自动使用 `db/config.json` 中的 `SID_TT` 与 `TTWID` 组装 Cookie。
- 如需显式覆盖：在 `main.py` 顶部提供 `USER_COOKIES` 即可：
```python
USER_COOKIES = {
    "sid_tt": "你的 sid_tt",
    "ttwid": "你的 ttwid",
}
```
- 留空 `{}` 则使用内置默认值（示例用），实际使用建议填写你的有效 Cookie。

### Token 与签名
- 上传用的临时 `token` 有效期约 1 小时：
  - `main.py` 中每张图片上传前都会检查，超过 3600 秒自动调用 `step_prepare_upload()` 续期。
- comp 请求需要 `msToken` 与 `a_bogus`：
  - `ms_token.py` 会在任务开始与必要时刷新 msToken；
  - `encrypt.js` 中 `signABogusV3(query, body, ua, env)` 为 Go 版完整移植，`main.py/samantha_client.py` 调用生成 `a_bogus`。

### 日志策略
- 每完成 3 张图片（即每 3×3 次上传流程）输出一次汇总：`已上传完成本轮第 x 个图片`。
- 仅在 HTTP 失败或异常时打印错误详情，避免噪声。

### 常见问题
- 网络/代理相关：本项目所有网络请求统一使用一个会话，并且默认忽略系统环境代理（不读 `HTTP(S)_PROXY`）。
  - 如需强制不走任何代理：保持 `db/config.json` 中 `PROXIES` 为 `null` 或直接去掉该字段。
  - 如需使用代理：将 `PROXIES` 配置为 requests 标准格式。
- 提示 Cookie 失效：在 `main.py` 顶部 `USER_COOKIES` 填入最新 `sid_tt/ttwid`。
- 无法生成签名：确认 `encrypt.js` 存在、Node 环境可用、`crypto-js` 可用。
- 未解析到 URL：程序会尝试刷新 `msToken` 后重试一次；若仍失败，检查 Cookie/账号权限/返回内容格式。

### 目录结构示例
```
ai_tools/
  main.py
  config.py
  config.json
  utils.py
  imagex_client.py
  samantha_client.py
  ms_token.py
  encrypt.js
  output/
    level3/
  level3/
    xxx.jpg
```


