/**
 * 封装的加密函数
 * @param {number} type - 加密类型 (1或2)
 * @returns {string} 加密后的密文
 */
/**
 * RC4 加密算法实现
 * @param {string} key - 加密密钥
 * @param {string} data - 要加密的数据
 * @returns {string} 加密后的字符串
 */
const CryptoJS = require('crypto-js');
function rc4Encrypt(key, data) {
  // 初始化 S 盒
  const sBox = [];
  for (let i = 0; i < 256; i++) {
    sBox[i] = i;
  }

  // 密钥调度算法 (KSA)
  let j = 0;
  for (let i = 0; i < 256; i++) {
    j = (j + sBox[i] + key.charCodeAt(i % key.length)) % 256;
    // 交换 sBox[i] 和 sBox[j]
    [sBox[i], sBox[j]] = [sBox[j], sBox[i]];
  }

  // 伪随机生成算法 (PRGA)
  let result = '';
  let i = 0;
  j = 0;

  for (let k = 0; k < data.length; k++) {
    i = (i + 1) % 256;
    j = (j + sBox[i]) % 256;
    // 交换 sBox[i] 和 sBox[j]
    [sBox[i], sBox[j]] = [sBox[j], sBox[i]];

    const keyByte = sBox[(sBox[i] + sBox[j]) % 256];
    result += String.fromCharCode(data.charCodeAt(k) ^ keyByte);
  }

  return result;
}

/**
 * 将字符串转换为字节数组
 * @param {string} str - 输入字符串
 * @returns {number[]} 字节数组
 */
function stringToBytes(str) {
  const bytes = [];
  for (let i = 0; i < str.length; i++) {
    bytes[i] = str.charCodeAt(i) & 0xFF;
  }
  return bytes;
}

/**
 * 使用自定义字母表进行 Base64 编码
 * @param {number[]} bytes - 字节数组
 * @param {string} alphabet - 自定义字母表
 * @returns {string} 编码后的字符串
 */
function customBase64Encode(bytes, alphabet) {
  const paddingChar = alphabet[64] || '=';
  let result = '';

  for (let i = 0; i < bytes.length; i += 3) {
    const byte1 = bytes[i];
    const byte2 = i + 1 < bytes.length ? bytes[i + 1] : 0;
    const byte3 = i + 2 < bytes.length ? bytes[i + 2] : 0;

    const index1 = byte1 >> 2;
    const index2 = ((byte1 & 0x03) << 4) | (byte2 >> 4);
    const index3 = ((byte2 & 0x0F) << 2) | (byte3 >> 6);
    const index4 = byte3 & 0x3F;

    result += alphabet[index1];
    result += alphabet[index2];
    result += i + 1 < bytes.length ? alphabet[index3] : paddingChar;
    result += i + 2 < bytes.length ? alphabet[index4] : paddingChar;
  }

  return result;
}

/**
 * 使用自定义字母表进行 Base64 解码
 * @param {string} alphabet - 自定义字母表
 * @param {string} encodedStr - 编码后的字符串
 * @returns {number[]} 解码后的字节数组
 */
function customBase64Decode(alphabet, encodedStr) {
  const bytes = [];

  for (let i = 0; i < encodedStr.length; i += 4) {
    const indices = [];

    for (let j = 0; j < 4; j++) {
      if (i + j < encodedStr.length) {
        const char = encodedStr.charAt(i + j);
        const index = alphabet.indexOf(char);
        indices.push(index === -1 ? 64 : index);
      } else {
        indices.push(64);
      }
    }

    const [b0, b1, b2, b3] = indices;

    // 解码第一个字节
    bytes.push((b0 << 2) | (b1 >> 4));

    // 解码第二个字节（如果存在）
    if (b2 !== 64) {
      bytes.push(((b1 & 0x0F) << 4) | (b2 >> 2));
    }

    // 解码第三个字节（如果存在）
    if (b3 !== 64) {
      bytes.push(((b2 & 0x03) << 6) | b3);
    }
  }

  return bytes;
}

/**
 * 加密函数：使用 RC4 加密后进行自定义 Base64 编码
 * @param {string} data - 要加密的数据
 * @param {string} key - 加密密钥
 * @param {string} alphabet - 自定义字母表
 * @returns {string} 加密后的密文
 */
function encrypt(data, key, alphabet) {
  const rc4Result = rc4Encrypt(key, data);
  const prefixedData = 'A' + key + rc4Result;
  const bytes = stringToBytes(prefixedData);
  return customBase64Encode(bytes, alphabet);
}
function encryptByType(type) {
    const alphabet = "Dkdpgh4ZKsQB80/Mfvw36XI1R25+WUAlEi7NLboqYTOPuzmFjJnryx9HVGcaStCe=";

    let plaintext;

    if (type === 1) {
        plaintext = getRandomizedPlaintext1();
    } else if (type === 2) {
        plaintext = getRandomizedPlaintext2(); // 等你提供第二段明文
    } else {
        throw new Error('Invalid type. Use 1 or 2.');
    }

    const key = String.fromCharCode(Math.floor(Math.random() * 256));
    return encrypt(JSON.stringify(plaintext), key, alphabet);
}



/**
 * 生成完全随机化的第一段明文
 * @returns {object} 随机化后的明文对象
 */
function getRandomizedPlaintext1() {

    return {"nWID":{"navigator":{"userAgent":"Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36","vendor":"Google Inc.","navToString":["vendorSub:[object String]","productSub:[object String]","vendor:[object String]","maxTouchPoints:[object Number]","scheduling:[object Scheduling]","userActivation:[object UserActivation]","doNotTrack:[object Null]","geolocation:[object Geolocation]","connection:[object NetworkInformation]","plugins:[object PluginArray]","mimeTypes:[object MimeTypeArray]","pdfViewerEnabled:[object Boolean]","webkitTemporaryStorage:[object DeprecatedStorageQuota]","webkitPersistentStorage:[object DeprecatedStorageQuota]","windowControlsOverlay:[object WindowControlsOverlay]","hardwareConcurrency:[object Number]","cookieEnabled:[object Boolean]","appCodeName:[object String]","appName:[object String]","appVersion:[object String]","platform:[object String]","product:[object String]","userAgent:[object String]","language:[object String]","languages:[object Array]","onLine:[object Boolean]","webdriver:[object Boolean]","getGamepads:[object Function]","javaEnabled:[object Function]","sendBeacon:[object Function]","vibrate:[object Function]","constructor:[object Function]","deprecatedRunAdAuctionEnforcesKAnonymity:[object Boolean]","protectedAudience:[object ProtectedAudience]","bluetooth:[object Bluetooth]","storageBuckets:[object StorageBucketManager]","clipboard:[object Clipboard]","credentials:[object CredentialsContainer]","keyboard:[object Keyboard]","managed:[object NavigatorManagedData]","mediaDevices:[object MediaDevices]","storage:[object StorageManager]","serviceWorker:[object ServiceWorkerContainer]","virtualKeyboard:[object VirtualKeyboard]","wakeLock:[object WakeLock]","deviceMemory:[object Number]","userAgentData:[object NavigatorUAData]","login:[object NavigatorLogin]","ink:[object Ink]","mediaCapabilities:[object MediaCapabilities]","hid:[object HID]","locks:[object LockManager]","gpu:[object GPU]","mediaSession:[object MediaSession]","permissions:[object Permissions]","presentation:[object Presentation]","usb:[object USB]","xr:[object XRSystem]","serial:[object Serial]","adAuctionComponents:[object Function]","runAdAuction:[object Function]","canLoadAdAuctionFencedFrame:[object Function]","clearAppBadge:[object Function]","getBattery:[object Function]","getUserMedia:[object Function]","requestMIDIAccess:[object Function]","requestMediaKeySystemAccess:[object Function]","setAppBadge:[object Function]","webkitGetUserMedia:[object Function]","clearOriginJoinedAdInterestGroups:[object Function]","createAuctionNonce:[object Function]","deprecatedReplaceInURN:[object Function]","deprecatedURNToURL:[object Function]","getInstalledRelatedApps:[object Function]","joinAdInterestGroup:[object Function]","leaveAdInterestGroup:[object Function]","updateAdInterestGroups:[object Function]","registerProtocolHandler:[object Function]","unregisterProtocolHandler:[object Function]","pemrissions:[object Object]","Symbol(Symbol.toStringTag):[object String]"],"cookieEnabled":1,"cpuClass":"undefined","oscpu":"undefined","plugins":"internal-pdf-viewer|application/pdf|pdf,internal-pdf-viewer|text/pdf|pdf,internal-pdf-viewer|application/pdf|pdf,internal-pdf-viewer|text/pdf|pdf,internal-pdf-viewer|application/pdf|pdf,internal-pdf-viewer|text/pdf|pdf,internal-pdf-viewer|application/pdf|pdf,internal-pdf-viewer|text/pdf|pdf,internal-pdf-viewer|application/pdf|pdf,internal-pdf-viewer|text/pdf|pdf","hardwareConcurrency":4},"canvas":{"isCanvasSupported":true,"canvasWinding":"yes","crc32":"36152DAF"},"screen":{"height":900,"width":1440,"colorDepth":24,"pixelDepth":24,"availHeight":817,"availWidth":1440,"availTop":25,"availLeft":0},"extra":{"timezone":8,"useOfSessionStorage":true,"useOfLocalStorage":true,"useOfIndexedDB":true,"forcedColors":false,"monochrome":0,"openDatabase":false,"reducedMotion":false,"architecture":255,"contrast":0,"colorGamut":"srgb"},"webgl":{"antialias":1,"blueBits":8,"depthBits":24,"greenBits":8,"maxCombinedTextureImageUnits":32,"maxCubeMapTextureSize":16384,"maxFragmentUniformVectors":1024,"maxRenderbufferSize":16384,"maxTextureImageUnits":16,"maxTextureSize":16384,"maxVaryingVectors":30,"maxVertexAttribs":16,"maxVertexTextureImageUnits":16,"maxVertexUniformVectors":1024,"shadingLanguageVersion":"WebGL GLSL ES 1.0 (OpenGL ES GLSL ES 1.0 Chromium)","stencilBits":0,"version":"WebGL 1.0 (OpenGL ES 2.0 Chromium)","maxAnisotropy":16,"renderer":"ANGLE (Intel, ANGLE Metal Renderer: Intel(R) Iris(TM) Plus Graphics, Unspecified Version)","vendor":"Google Inc. (Intel)"},"audio":{"audioFormats":"AAC:|HE-AAC:|video/x-ms-asf:|audio/mp4:maybe|application/vnd.ms-asf:|audio/x-matroska:|audio/aacp:|audio/mpeg4-generic:|audio/MP4A-LATM:|video/quicktime:|video/x-flv:|audio/3gpp:|audio/3gpp2:|audio/AMR-NB:|audio/AMR-WB:|audio/GSM:|audio/aac:probably|audio/basic:|audio/flac:probably|audio/midi:|audio/mpeg:probably|audio/mp4; codecs=\"mp4a.40.2\":probably|audio/mp4; codecs=\"ac-3\":|audio/mp4; codecs=\"ec-3\":|audio/ogg; codecs=\"flac\":probably|audio/ogg; codecs=\"vorbis\":probably|audio/ogg; codecs=\"opus\":probably|audio/wav; codecs=\"1\":probably|audio/webm; codecs=\"vorbis\":probably|audio/webm; codecs=\"opus\":probably|audio/x-aiff:|audio/x-mpegurl:|","audioContext":{"channelCount":2,"channelCountMode":"explicit","channelInterpretation":"speakers","maxChannelCount":2,"numberOfInputs":1,"numberOfOutputs":0,"sampleRate":48000,"state":"suspended"},"frequencyAnalyser":{"channelCount":2,"channelCountMode":"max","channelInterpretation":"speakers","fftSize":2048,"frequencyBinCount":1024,"maxDecibels":-30,"minDecibels":-100,"numberOfInputs":1,"numberOfOutputs":1,"smoothingTimeConstant":0.8},"audioFp":"124.04347657808103"},"video":{"videoFormats":"video/mp4; codecs=\"flac\":probably|video/mp4; codecs=\"H.264, mp3\":|video/mp4; codecs=\"H.264, aac\":|video/mpeg; codec=\"H.264\":|video/ogg; codecs=\"theora\":|video/ogg; codecs=\"opus\":probably|video/webm; codecs=\"vp9, opus\":probably|video/webm; codecs=\"vp8, vorbis\":probably|"},"math":{"acos":1.4473588658278522,"acosh":709.889355822726,"acoshPf":355.291251501643,"asin":0.12343746096704435,"asinh":0.881373587019543,"asinhPf":0.8813735870195429,"atanh":0.5493061443340548,"atanhPf":0.5493061443340548,"atan":0.4636476090008061,"sin":0.8178819121159085,"sinh":1.1752011936438014,"sinhPf":2.534342107873324,"cos":-0.8390715290095377,"cosh":1.5430806348152437,"coshPf":1.5430806348152437,"tan":-1.4214488238747245,"tanh":0.7615941559557649,"tanhPf":0.7615941559557649,"exp":2.718281828459045,"expm1":1.718281828459045,"expm1Pf":1.718281828459045,"log1p":2.3978952727983707,"log1pPf":2.3978952727983707,"powPI":1.9275814160560204e-50},"envCode":1,"ubCode":14,"ms_accid":"","custom":"{\"version\":\"0.0.0.1\",\"fxgDid\":\"\",\"uuid\":\"955c9761-b4a1-4824-9e59-019cfd1e2aa4\",\"collectTime\":111.5,\"aid\":497858,\"pageId\":26930}","ms_version":"0.0.0.1"},"wID":{"msgType":3}};
}

/**
 * 生成随机UUID
 * @returns {string} 随机UUID
 */
function generateRandomUUID() {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
        const r = Math.random() * 16 | 0;
        const v = c == 'x' ? r : (r & 0x3 | 0x8);
        return v.toString(16);
    });
}

/**
 * 占位函数 - 第二段明文（等你提供）
 * @returns {object} 第二段明文对象
 */
function getRandomizedPlaintext2() {
    // 等你提供第二段明文，我会实现这个函数
   return {"battery":{"charging":1,"chargingTime":"0","dischargingTime":"Infinity","level":100},"document":{"all":12,"characterSet":"UTF-8","compatMode":"CSS1Compat","documentMode":"undefined","images":99,"layers":4},"navigator":{"appCodeName":"Mozilla","appMinorVersion":"undefined","appName":"Netscape","appVersion":"5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36","bluetooth":99,"buildID":"undefined","cookieEnabled":1,"cpuClass":"undefined","credentials":99,"deviceMemory":"8","doNotTrack":"null","hardwareConcurrency":4,"language":"zh-CN","languages":"zh-CN,zh","maxTouchPoints":-1,"msDoNotTrack":"undefined","oscpu":"undefined","platform":"MacIntel","product":"Gecko","productSub":"20030107","requestMediaKeySystemAccess":3,"storage":99,"systemLanguage":"undefined","touchEvent":2,"touchstart":2,"userLanguage":"undefined","vendor":"Google Inc.","vendorSub":"","vibrate":3,"webdriver":"false"},"plugins":{"plugin":["internal-pdf-viewer|application/pdf|pdf","internal-pdf-viewer|text/pdf|pdf","internal-pdf-viewer|application/pdf|pdf","internal-pdf-viewer|text/pdf|pdf","internal-pdf-viewer|application/pdf|pdf","internal-pdf-viewer|text/pdf|pdf","internal-pdf-viewer|application/pdf|pdf","internal-pdf-viewer|text/pdf|pdf","internal-pdf-viewer|application/pdf|pdf","internal-pdf-viewer|text/pdf|pdf"],"pv":"0"},"screen":{"innerWidth":1440,"innerHeight":695,"outerWidth":1440,"outerHeight":816,"screenX":0,"screenY":25,"pageXOffset":0,"pageYOffset":0,"availWidth":1440,"availHeight":817,"sizeWidth":1440,"sizeHeight":900,"clientWidth":1440,"clientHeight":695,"colorDepth":24,"pixelDepth":24,"orientaionType":"landscape-primary","orientaionAngle":0},"webgl":{"antialias":1,"blueBits":8,"depthBits":24,"greenBits":8,"maxCombinedTextureImageUnits":32,"maxCubeMapTextureSize":16384,"maxFragmentUniformVectors":1024,"maxRenderbufferSize":16384,"maxTextureImageUnits":16,"maxTextureSize":16384,"maxVaryingVectors":30,"maxVertexAttribs":16,"maxVertexTextureImageUnits":16,"maxVertexUniformVectors":1024,"shadingLanguageVersion":"WebGL GLSL ES 1.0 (OpenGL ES GLSL ES 1.0 Chromium)","stencilBits":0,"version":"WebGL 1.0 (OpenGL ES 2.0 Chromium)","maxAnisotropy":16,"renderer":"ANGLE (Intel, ANGLE Metal Renderer: Intel(R) Iris(TM) Plus Graphics, Unspecified Version)","vendor":"Google Inc. (Intel)"},"window":{"ActiveXObject":4,"BluetoothUUID":3,"devicePixelRatio":2,"external":99,"Image":3,"indexDB":4,"isSecureContext":1,"localStorage":13,"location":"https://www.doubao.com/chat/16904751044639490","locationbar":99,"mozRTCPeerConnection":4,"netscape":4,"postMessage":3,"sessionStorage":13,"toolbar":99,"webkitRequestAnimationFrame":3},"envCode":1,"ubCode":14,"nWID":{"navigator":{"userAgent":"Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36","vendor":"Google Inc.","navToString":["vendorSub:[object String]","productSub:[object String]","vendor:[object String]","maxTouchPoints:[object Number]","scheduling:[object Scheduling]","userActivation:[object UserActivation]","doNotTrack:[object Null]","geolocation:[object Geolocation]","connection:[object NetworkInformation]","plugins:[object PluginArray]","mimeTypes:[object MimeTypeArray]","pdfViewerEnabled:[object Boolean]","webkitTemporaryStorage:[object DeprecatedStorageQuota]","webkitPersistentStorage:[object DeprecatedStorageQuota]","windowControlsOverlay:[object WindowControlsOverlay]","hardwareConcurrency:[object Number]","cookieEnabled:[object Boolean]","appCodeName:[object String]","appName:[object String]","appVersion:[object String]","platform:[object String]","product:[object String]","userAgent:[object String]","language:[object String]","languages:[object Array]","onLine:[object Boolean]","webdriver:[object Boolean]","getGamepads:[object Function]","javaEnabled:[object Function]","sendBeacon:[object Function]","vibrate:[object Function]","constructor:[object Function]","deprecatedRunAdAuctionEnforcesKAnonymity:[object Boolean]","protectedAudience:[object ProtectedAudience]","bluetooth:[object Bluetooth]","storageBuckets:[object StorageBucketManager]","clipboard:[object Clipboard]","credentials:[object CredentialsContainer]","keyboard:[object Keyboard]","managed:[object NavigatorManagedData]","mediaDevices:[object MediaDevices]","storage:[object StorageManager]","serviceWorker:[object ServiceWorkerContainer]","virtualKeyboard:[object VirtualKeyboard]","wakeLock:[object WakeLock]","deviceMemory:[object Number]","userAgentData:[object NavigatorUAData]","login:[object NavigatorLogin]","ink:[object Ink]","mediaCapabilities:[object MediaCapabilities]","hid:[object HID]","locks:[object LockManager]","gpu:[object GPU]","mediaSession:[object MediaSession]","permissions:[object Permissions]","presentation:[object Presentation]","usb:[object USB]","xr:[object XRSystem]","serial:[object Serial]","adAuctionComponents:[object Function]","runAdAuction:[object Function]","canLoadAdAuctionFencedFrame:[object Function]","clearAppBadge:[object Function]","getBattery:[object Function]","getUserMedia:[object Function]","requestMIDIAccess:[object Function]","requestMediaKeySystemAccess:[object Function]","setAppBadge:[object Function]","webkitGetUserMedia:[object Function]","clearOriginJoinedAdInterestGroups:[object Function]","createAuctionNonce:[object Function]","deprecatedReplaceInURN:[object Function]","deprecatedURNToURL:[object Function]","getInstalledRelatedApps:[object Function]","joinAdInterestGroup:[object Function]","leaveAdInterestGroup:[object Function]","updateAdInterestGroups:[object Function]","registerProtocolHandler:[object Function]","unregisterProtocolHandler:[object Function]","pemrissions:[object Object]","Symbol(Symbol.toStringTag):[object String]"],"cookieEnabled":1,"cpuClass":"undefined","oscpu":"undefined","plugins":"internal-pdf-viewer|application/pdf|pdf,internal-pdf-viewer|text/pdf|pdf,internal-pdf-viewer|application/pdf|pdf,internal-pdf-viewer|text/pdf|pdf,internal-pdf-viewer|application/pdf|pdf,internal-pdf-viewer|text/pdf|pdf,internal-pdf-viewer|application/pdf|pdf,internal-pdf-viewer|text/pdf|pdf,internal-pdf-viewer|application/pdf|pdf,internal-pdf-viewer|text/pdf|pdf","hardwareConcurrency":4},"canvas":{"isCanvasSupported":true,"canvasWinding":"yes","crc32":"36152DAF"},"screen":{"height":900,"width":1440,"colorDepth":24,"pixelDepth":24,"availHeight":817,"availWidth":1440,"availTop":25,"availLeft":0},"extra":{"timezone":8,"useOfSessionStorage":true,"useOfLocalStorage":true,"useOfIndexedDB":true,"forcedColors":false,"monochrome":0,"openDatabase":false,"reducedMotion":false,"architecture":255,"contrast":0,"colorGamut":"srgb"},"webgl":{"antialias":1,"blueBits":8,"depthBits":24,"greenBits":8,"maxCombinedTextureImageUnits":32,"maxCubeMapTextureSize":16384,"maxFragmentUniformVectors":1024,"maxRenderbufferSize":16384,"maxTextureImageUnits":16,"maxTextureSize":16384,"maxVaryingVectors":30,"maxVertexAttribs":16,"maxVertexTextureImageUnits":16,"maxVertexUniformVectors":1024,"shadingLanguageVersion":"WebGL GLSL ES 1.0 (OpenGL ES GLSL ES 1.0 Chromium)","stencilBits":0,"version":"WebGL 1.0 (OpenGL ES 2.0 Chromium)","maxAnisotropy":16,"renderer":"ANGLE (Intel, ANGLE Metal Renderer: Intel(R) Iris(TM) Plus Graphics, Unspecified Version)","vendor":"Google Inc. (Intel)"},"audio":{"audioFormats":"AAC:|HE-AAC:|video/x-ms-asf:|audio/mp4:maybe|application/vnd.ms-asf:|audio/x-matroska:|audio/aacp:|audio/mpeg4-generic:|audio/MP4A-LATM:|video/quicktime:|video/x-flv:|audio/3gpp:|audio/3gpp2:|audio/AMR-NB:|audio/AMR-WB:|audio/GSM:|audio/aac:probably|audio/basic:|audio/flac:probably|audio/midi:|audio/mpeg:probably|audio/mp4; codecs=\"mp4a.40.2\":probably|audio/mp4; codecs=\"ac-3\":|audio/mp4; codecs=\"ec-3\":|audio/ogg; codecs=\"flac\":probably|audio/ogg; codecs=\"vorbis\":probably|audio/ogg; codecs=\"opus\":probably|audio/wav; codecs=\"1\":probably|audio/webm; codecs=\"vorbis\":probably|audio/webm; codecs=\"opus\":probably|audio/x-aiff:|audio/x-mpegurl:|","audioContext":{"channelCount":2,"channelCountMode":"explicit","channelInterpretation":"speakers","maxChannelCount":2,"numberOfInputs":1,"numberOfOutputs":0,"sampleRate":48000,"state":"suspended"},"frequencyAnalyser":{"channelCount":2,"channelCountMode":"max","channelInterpretation":"speakers","fftSize":2048,"frequencyBinCount":1024,"maxDecibels":-30,"minDecibels":-100,"numberOfInputs":1,"numberOfOutputs":1,"smoothingTimeConstant":0.8},"audioFp":"124.04347657808103"},"video":{"videoFormats":"video/mp4; codecs=\"flac\":probably|video/mp4; codecs=\"H.264, mp3\":|video/mp4; codecs=\"H.264, aac\":|video/mpeg; codec=\"H.264\":|video/ogg; codecs=\"theora\":|video/ogg; codecs=\"opus\":probably|video/webm; codecs=\"vp9, opus\":probably|video/webm; codecs=\"vp8, vorbis\":probably|"},"math":{"acos":1.4473588658278522,"acosh":709.889355822726,"acoshPf":355.291251501643,"asin":0.12343746096704435,"asinh":0.881373587019543,"asinhPf":0.8813735870195429,"atanh":0.5493061443340548,"atanhPf":0.5493061443340548,"atan":0.4636476090008061,"sin":0.8178819121159085,"sinh":1.1752011936438014,"sinhPf":2.534342107873324,"cos":-0.8390715290095377,"cosh":1.5430806348152437,"coshPf":1.5430806348152437,"tan":-1.4214488238747245,"tanh":0.7615941559557649,"tanhPf":0.7615941559557649,"exp":2.718281828459045,"expm1":1.718281828459045,"expm1Pf":1.718281828459045,"log1p":2.3978952727983707,"log1pPf":2.3978952727983707,"powPI":1.9275814160560204e-50},"envCode":1,"ubCode":14,"ms_accid":"","custom":"{\"version\":\"0.0.0.1\",\"fxgDid\":\"\",\"uuid\":\"955c9761-b4a1-4824-9e59-019cfd1e2aa4\",\"collectTime\":12230.800000000047}","ms_version":"0.0.0.1"},"custom":{"WebId":"{\"aa\":{\"code\":0,\"ab\":33,\"ba\":33,\"al\":34,\"alFunc\":34},\"bb\":{\"code\":0,\"me\":[],\"mept\":[\"totalJSHeapSize\",\"usedJSHeapSize\",\"jsHeapSizeLimit\"]},\"cc\":{\"code\":0,\"isT\":false,\"length\":1}}"},"wID":{"browserType":16,"jsFontsList":"1fffffff","jsv":"1.5","load":3,"magic":3,"msgType":1,"nap":"11311144241322243122","nativeLength":33,"privacyMode":0,"timestamp":"1755654549409","timezone":8,"aid":497858,"pageId":26930}}
}

// 使用示例：
// const encrypted1 = encryptByType(1); // 使用第一段随机化明文
// const encrypted2 = encryptByType(2); // 使用第二段随机化明文（需要你先提供）

//console.log('第一段明文加密结果:', encryptByType(1));


function getSignatureKey(secretAccessKey, dateStamp, region, service) {
  const kDate   = CryptoJS.HmacSHA256(dateStamp, 'AWS4' + secretAccessKey.secretAccessKey);
  const kRegion = CryptoJS.HmacSHA256(region,   kDate);
  const kService= CryptoJS.HmacSHA256(service,  kRegion);
  const kSigning= CryptoJS.HmacSHA256('aws4_request', kService);
  return kSigning;            // WordArray
}
function stringToSign1(e,params,headers){
        var t = [];
        var plaintext = "GET\n/\n"  +
        `Action=ApplyImageUpload&FileExtension=${params.FileExtension}&FileSize=${params.FileSize}&NeedFallback=true&ServiceId=a9rns2rl98&Version=2018-08-01&s=${params.s}\n` +
        `x-amz-date:${e}\n` +
        `x-amz-security-token:${headers.sessionToken}\n` +
        "\n" +
        "x-amz-date;x-amz-security-token\n" +
        "".concat(CryptoJS.SHA256(""))
    return t.push("AWS4-HMAC-SHA256"),
    t.push(e),
    t.push(e.substr(0, 8) + "/cn-north-1/imagex/aws4_request"),
    t.push(CryptoJS.SHA256(plaintext)),
    t.join("\n")
}

function stringToSign2(e,params,headers,data_encrypt){
        var t = [];
        var plaintext = "POST\n" +
            "/\n" +
            "Action=CommitImageUpload&ServiceId=a9rns2rl98&Version=2018-08-01\n" +
            `x-amz-content-sha256:${data_encrypt}\n` +
            `x-amz-date:${e}\n` +
            `x-amz-security-token:${headers.sessionToken}\n` +
            "\n" +
            "x-amz-content-sha256;x-amz-date;x-amz-security-token\n" +
            data_encrypt
    return t.push("AWS4-HMAC-SHA256"),
    t.push(e),
    t.push(e.substr(0, 8) + "/cn-north-1/imagex/aws4_request"),
    t.push(CryptoJS.SHA256(plaintext)),
    t.join("\n")
}
function signature1(e, t, params){
    return CryptoJS.HmacSHA256(stringToSign1(t,params,e), getSignatureKey(e, t.substr(0, 8), "cn-north-1", "imagex", true), "hex")
}

function signature2(e, t, params, data_encrypt){
    return CryptoJS.HmacSHA256(stringToSign2(t,params,e,data_encrypt), getSignatureKey(e, t.substr(0, 8), "cn-north-1", "imagex", true), "hex")
}

function a(e, t, params) {
    var r = []
      , i = t.substr(0, 8) + "/cn-north-1/imagex/aws4_request";
    return r.push("".concat("AWS4-HMAC-SHA256", " Credential=").concat(e.accessKeyId, "/").concat(i)),
    r.push("SignedHeaders=".concat("x-amz-date;x-amz-security-token")),
    r.push("Signature=".concat(signature1(e, t, params))),
    r.join(", ")
}
function b(e, t, params,data ) {
    var r = []
      , i = t.substr(0, 8) + "/cn-north-1/imagex/aws4_request";
    return r.push("".concat("AWS4-HMAC-SHA256", " Credential=").concat(e.accessKeyId, "/").concat(i)),
    r.push("SignedHeaders=".concat("x-amz-content-sha256;x-amz-date;x-amz-security-token")),
    r.push("Signature=".concat(signature2(e, t, params, data))),
    r.join(", ")
}
e = {
    "accessKeyId": "AKTPNWI5ODA3MmU0OGI2NGNkMmE1ODA1MDIwMzRjMDZmNTc",
    "secretAccessKey": "CMdaojHyuAvOe9XIOTLVbnP0mpdcpjTuV7PpgwDv5dVA/u+HUsz+OwlAI3DKMhet",
    "sessionToken": "STS2eyJMVEFjY2Vzc0tleUlkIjoiQUtMVFlUZGhPR0ptWVRNNFl6ZG1OR1JoWVRoaE0yWTJPVFl5TW1SbU0yRmhNREEiLCJBY2Nlc3NLZXlJZCI6IkFLVFBOV0k1T0RBM01tVTBPR0kyTkdOa01tRTFPREExTURJd016UmpNRFptTlRjIiwiU2lnbmVkU2VjcmV0QWNjZXNzS2V5IjoiUyszeEIwUm42ajJCVTdOVG1pM3ZUaDJYUjN5UE0rZU9iM2NJS0p2azZuYkMzYzR2cTlXeUNJbVV0ODh4emVSR2RjNlBUK3E0TmNOemxXV2VFKytyYjVlU0lOc29XMEkrbUFkQ2ZqQnZjeWM9IiwiRXhwaXJlZFRpbWUiOjE3NTU4MzAyOTAsIlBvbGljeVN0cmluZyI6IntcIlN0YXRlbWVudFwiOlt7XCJFZmZlY3RcIjpcIkFsbG93XCIsXCJBY3Rpb25cIjpbXCJJbWFnZVg6QXBwbHlJbWFnZVVwbG9hZFwiLFwiSW1hZ2VYOkNvbW1pdEltYWdlVXBsb2FkXCJdLFwiUmVzb3VyY2VcIjpbXCJ0cm46SW1hZ2VYOio6KjpTZXJ2aWNlSWQvYTlybnMycmw5OFwiXX0se1wiRWZmZWN0XCI6XCJBbGxvd1wiLFwiQWN0aW9uXCI6W1wiUFNNXCJdLFwiUmVzb3VyY2VcIjpbXCJmbG93LmFsaWNlLnJlc291cmNlX2NlbnRlclwiXX1dfSIsIlNpZ25hdHVyZSI6IjlhNzc5NDFhMTZjMmZlMzJkMzBmOWM0MzMxZjMwMWU4ZjNjMDBjZGY2MjdkOTIzYTExYzliYjc5N2U2NTk5ZDEifQ=="
}



function get_authorization(token,FileSize,FileExtension){
    var time = (new Date).toISOString().replace(/\.\d{3}Z$/, "Z").replace(/[:\-]|\.\d{3}/g, "")
    params = {
        "Action": "ApplyImageUpload",
        "Version": "2018-08-01",
        "ServiceId": "a9rns2rl98",
        "NeedFallback": "true",
        "FileSize": FileSize,
        "FileExtension": FileExtension,
        "s": Math.random().toString(36).substring(2)
    }
    authorization = a(token,time,params)

    return {
        "authorization":authorization,
        "time":time,
        "params":params
    }
}

function get_authorization2(token,data){
    var time = (new Date).toISOString().replace(/\.\d{3}Z$/, "Z").replace(/[:\-]|\.\d{3}/g, "")
    params = {
        "Action": "CommitImageUpload",
        "Version": "2018-08-01",
        "ServiceId": "a9rns2rl98",
    }
    data = "".concat(CryptoJS.SHA256(JSON.stringify(data)))
    authorization = b(token,time,params,data)

    return {
        "authorization":authorization,
        "time":time,
        "x-amz-content-sha256":data
    }
}

// ===================== a_bogus 生成（JS 版简化移植） =====================
function hexToBytes(hex) {
  const bytes = [];
  for (let c = 0; c < hex.length; c += 2) {
    bytes.push(parseInt(hex.substr(c, 2), 16));
  }
  return bytes;
}

// ===================== 完整移植 Go 的 signABogusV3（无缩写） =====================
// 常量与全局变量
const aBogusSalt = "dhzx";
let aBogusV3Version = "1.0.1.20";
let aPageId = 22740;
let aAid = 2631;
let aStack37 = [0, 3, 6, 3, 1];
const aBogusRc4Key1 = [0, 1, 14];

function SetABogusV3Version(v){ aBogusV3Version = v; }
function SetABogusV3Aid(a, p){ aAid = a; aPageId = p; }
function SetABogusV3Stack37(a){ aStack37 = a; }

// SM3 实现（返回字节数组）
function sm3SumBytes(inputBytes){
  function rotl(x, n){ return ((x << n) | (x >>> (32 - n))) >>> 0; }
  function P0(x){ return (x ^ rotl(x, 9) ^ rotl(x, 17)) >>> 0; }
  function P1(x){ return (x ^ rotl(x, 15) ^ rotl(x, 23)) >>> 0; }
  function FF(x,y,z,j){ return j>=0 && j<=15 ? (x ^ y ^ z) >>> 0 : ((x & y) | (x & z) | (y & z)) >>> 0; }
  function GG(x,y,z,j){ return j>=0 && j<=15 ? (x ^ y ^ z) >>> 0 : ((x & y) | ((~x) & z)) >>> 0; }

  // 填充
  const len = inputBytes.length;
  const bitLen = len * 8;
  const msg = inputBytes.slice();
  msg.push(0x80);
  while ((msg.length % 64) !== 56) msg.push(0);
  // 64 位大端长度
  const high = Math.floor(bitLen / 0x100000000);
  const low = bitLen >>> 0;
  for (let i = 7; i >= 0; i--){
    if (i >= 4) msg.push((high >>> ((i-4)*8)) & 0xFF); else msg.push((low >>> (i*8)) & 0xFF);
  }

  // IV
  let V = [
    0x7380166f, 0x4914b2b9, 0x172442d7, 0xda8a0600,
    0xa96f30bc, 0x163138aa, 0xe38dee4d, 0xb0fb0e4e
  ];

  for (let i = 0; i < msg.length; i += 64){
    const B = msg.slice(i, i+64);
    const W = new Array(68);
    const W1 = new Array(64);
    // W0..15
    for (let j = 0; j < 16; j++){
      W[j] = ((B[j*4] << 24) | (B[j*4+1] << 16) | (B[j*4+2] << 8) | (B[j*4+3])) >>> 0;
    }
    for (let j = 16; j < 68; j++){
      const x = (W[j-16] ^ W[j-9] ^ rotl(W[j-3], 15)) >>> 0;
      W[j] = (P1(x) ^ rotl(W[j-13], 7) ^ W[j-6]) >>> 0;
    }
    for (let j = 0; j < 64; j++){
      W1[j] = (W[j] ^ W[j+4]) >>> 0;
    }
    let A = V[0], Bv = V[1], C = V[2], D = V[3], E = V[4], Fv = V[5], G = V[6], H = V[7];
    for (let j = 0; j < 64; j++){
      const Tj = j <= 15 ? 0x79cc4519 : 0x7a879d8a;
      const SS1 = rotl(((rotl(A,12) + E + rotl(Tj, j)) >>> 0), 7);
      const SS2 = (SS1 ^ rotl(A,12)) >>> 0;
      const TT1 = (FF(A,Bv,C,j) + D + SS2 + W1[j]) >>> 0;
      const TT2 = (GG(E,Fv,G,j) + H + SS1 + W[j]) >>> 0;
      D = C; C = rotl(Bv, 9); Bv = A; A = TT1 >>> 0;
      H = G; G = rotl(Fv, 19); Fv = E; E = P0(TT2) >>> 0;
    }
    V = [
      (V[0]^A)>>>0, (V[1]^Bv)>>>0, (V[2]^C)>>>0, (V[3]^D)>>>0,
      (V[4]^E)>>>0, (V[5]^Fv)>>>0, (V[6]^G)>>>0, (V[7]^H)>>>0
    ];
  }
  // 输出字节
  const out = [];
  for (let i = 0; i < 8; i++){
    out.push((V[i]>>>24)&0xFF, (V[i]>>>16)&0xFF, (V[i]>>>8)&0xFF, (V[i])&0xFF);
  }
  return out;
}

function toUtf8Bytes(str){
  return Array.from(Buffer.from(str, 'utf8'));
}

// rc4V3 实现（与 Go 一致）
function rc4V3Bytes(plainBytes, pubKeyBytes){
  const sBox = new Array(256);
  for (let i = 0; i < 256; i++) sBox[i] = 255 - i;
  let j = 0;
  for (let i = 0; i < 256; i++){
    j = ( (j * sBox[i]) + j + pubKeyBytes[i % pubKeyBytes.length] ) % 256;
    const t = sBox[i]; sBox[i] = sBox[j]; sBox[j] = t;
  }
  let lastPos = 1;
  let t = sBox[lastPos] % 256;
  let t2 = sBox[t];
  sBox[lastPos] = t2; sBox[t] = t;
  const result = [];
  let lastXorV = 0;
  for (let i = 0; i < plainBytes.length; i++){
    let i2 = (i + 1) % 256;
    if (lastXorV === 0){ lastXorV = t; t = 0; }
    let b = (sBox[i2] + sBox[lastXorV]) % 256;
    const b2 = (sBox[b] ^ plainBytes[i]) & 0xFF;
    result.push(b2);
    i2 = (i2 + 1) % 256;
    b = (sBox[i2] + lastXorV) % 256;
    lastXorV = b;
    t = sBox[i2]; sBox[i2] = sBox[b]; sBox[b] = t;
  }
  return result;
}

function generateRandom(rv, arr){
  const stack = new Array(64).fill(0);
  stack[4] = 170; stack[5] = 85;
  stack[6] = Math.floor(rv * 65535);
  const s7 = stack[6] & 255; const s8 = (stack[6] >>> 8) & 255;
  const b9 = (s7 & stack[4]) | (arr[0] & stack[5]);
  const b10 = (s7 & stack[5]) | (arr[0] & stack[4]);
  const b11 = (s8 & stack[4]) | (arr[1] & stack[5]);
  const b12 = (s8 & stack[5]) | (arr[1] & stack[4]);
  return [b9&255, b10&255, b11&255, b12&255];
}
function generateRandom2(rv, rv2, arr){
  const stack = new Array(64).fill(0);
  stack[4] = 170; stack[5] = 85;
  stack[7] = Math.floor(rv2 * 240);
  const s8 = ((((Math.floor(rv*255) & 77) | (1<<1)) | (1<<4)) | (1<<5)) | (1<<7);
  const b9 = (stack[7] & stack[4]) | (arr[0] & stack[5]);
  const b10= (stack[7] & stack[5]) | (arr[0] & stack[4]);
  const b11= (s8 & stack[4]) | (arr[1] & stack[5]);
  const b12= (s8 & stack[5]) | (arr[1] & stack[4]);
  return [b9&255, b10&255, b11&255, b12&255];
}
function generateRandom3(rv, rv2, arr){
  const stack = new Array(64).fill(0);
  stack[4] = 170; stack[5] = 85;
  stack[6] = Math.floor(rv * 65535);
  const s7 = stack[6] & 255;
  const s8 = Math.floor(rv2 * 40);
  const b9 = (s7 & stack[4]) | (arr[0] & stack[5]);
  const b10= (s7 & stack[5]) | (arr[0] & stack[4]);
  const b11= (s8 & stack[4]) | (arr[1] & stack[5]);
  const b12= (s8 & stack[5]) | (arr[1] & stack[4]);
  return [b9&255, b10&255, b11&255, b12&255];
}

function arrayExtend(inArr){
  const constArray = [145, 110, 66, 189, 44, 211];
  const ret = [];
  for (let i = 0; i < inArr.length - 2; i += 3){
    const rv = Math.random();
    const r = (Math.floor(1000*rv) & 255);
    ret.push( (r&constArray[0]) | (constArray[1]&inArr[i]) );
    ret.push( (r&constArray[2]) | (constArray[3]&inArr[i+1]) );
    ret.push( (r&constArray[4]) | (constArray[5]&inArr[i+2]) );
    ret.push( (constArray[0]&inArr[i]) | (constArray[2]&inArr[i+1]) | (constArray[4]&inArr[i+2]) );
  }
  for (let i = 0; i < (inArr.length % 3); i++){
    ret.push(inArr[inArr.length - (inArr.length%3) + i]);
  }
  return ret;
}

function signABogusV3(query, body, ua, env){
  // env
  if (!env || env.split('|').length !== 9){
    const p0 = Math.floor(Math.random()*400)+1000;
    const p1 = Math.floor(Math.random()*100)+600;
    env = `${p0}|${p1}|1512|890|1512|890|1512|982|MacIntel`;
  }
  // query/body sm3 两次
  const querySm3 = sm3SumBytes(toUtf8Bytes(query + aBogusSalt));
  const querySm32 = sm3SumBytes(querySm3);
  const bodySm3 = sm3SumBytes(toUtf8Bytes(body + aBogusSalt));
  const bodySm32 = sm3SumBytes(bodySm3);

  // ua 经 rc4V3 + base64，再 sm3
  const rc4Ua = rc4V3Bytes(toUtf8Bytes(ua||''), aBogusRc4Key1);
  const uaBase64 = customBase64Encode(rc4Ua, "ckdp1h4ZKsUB80/Mfvw36XIgR25+WQAlEi7NLboqYTOPuzmFjJnryx9HVGDaStCe");
  const uaSm3 = sm3SumBytes(toUtf8Bytes(uaBase64));

  const t1 = Date.now();
  const t2 = 1721836800000;
  const t3 = t1 - 10 - Math.floor(Math.random()*10);
  const t5 = t3 - Math.floor(Math.random()*2) - 2;
  const t4 = t5 - Math.floor(Math.random()*2) - 2;

  const bogusStack = new Array(128);
  bogusStack[8] = aPageId;
  bogusStack[9] = aAid;
  bogusStack[12] = 3;
  bogusStack[16] = 1;
  bogusStack[17] = aBogusRc4Key1[2];
  bogusStack[24] = 41;
  bogusStack[26] = Math.floor((t1 - t2) / 1000 / 60 / 60 / 24 / 14) & 255;
  bogusStack[27] = 6;
  bogusStack[28] = ((t3 - t4 + 3) & 255) & 255;
  bogusStack[29] = (t3 & 255);
  bogusStack[30] = ((t3 >>> 8) & 255);
  bogusStack[31] = ((t3 >>> 16) & 255);
  bogusStack[32] = ((t3 >>> 24) & 255);
  bogusStack[33] = Math.floor(t3 / 256 / 256 / 256 / 256) & 255;
  bogusStack[34] = Math.floor(t3 / 256 / 256 / 256 / 256 / 256) & 255;
  bogusStack[35] = (bogusStack[16] % 256) & 255;
  bogusStack[36] = Math.floor(bogusStack[16] / 256) & 255;
  if (aStack37[0] === 0){ aStack37 = [ (Math.floor(Math.random()*3)+1) & 255, 0,0,0,129 ]; }
  bogusStack[37] = aStack37.slice();
  bogusStack[38] = bogusStack[37][4] & 255;
  bogusStack[39] = ((bogusStack[38]) >> 8) & 255;
  bogusStack[40] = bogusStack[37][0];
  bogusStack[41] = bogusStack[37][1];
  bogusStack[42] = bogusStack[37][2];
  bogusStack[43] = bogusStack[37][3];
  bogusStack[44] = (bogusStack[17]) & 255;
  bogusStack[45] = ((bogusStack[17]) >> 8) & 255;
  bogusStack[46] = ((bogusStack[17]) >> 12) & 255;
  bogusStack[47] = ((bogusStack[17]) >> 24) & 255;
  bogusStack[48] = querySm32[9];
  bogusStack[49] = querySm32[18];
  bogusStack[50] = 3;
  let dsQuerySm3 = querySm32[bogusStack[50]];
  if (dsQuerySm3 === 11){ dsQuerySm3 = querySm32[4]; }
  bogusStack[51] = dsQuerySm3;
  bogusStack[52] = bodySm32[10];
  bogusStack[53] = bodySm32[19];
  bogusStack[54] = 4;
  bogusStack[55] = bodySm32[bogusStack[54]];
  bogusStack[56] = uaSm3[11];
  bogusStack[57] = uaSm3[21];
  bogusStack[58] = 5;
  bogusStack[59] = uaSm3[bogusStack[58]];
  bogusStack[60] = (t5 & 255);
  bogusStack[61] = ((t5 >>> 8) & 255);
  bogusStack[62] = ((t5 >>> 16) & 255);
  bogusStack[63] = ((t5 >>> 24) & 255);
  bogusStack[64] = Math.floor(t5 / 256 / 256 / 256 / 256) & 255;
  bogusStack[65] = Math.floor(t5 / 256 / 256 / 256 / 256 / 256) & 255;
  bogusStack[66] = bogusStack[12] & 255;
  bogusStack[67] = (aPageId & 255);
  bogusStack[68] = ((aPageId >>> 8) & 255);
  bogusStack[69] = ((aPageId >>> 16) & 255);
  bogusStack[70] = ((aPageId >>> 24) & 255);
  bogusStack[71] = (aAid & 255);
  bogusStack[72] = ((aAid >>> 8) & 255);
  bogusStack[73] = ((aAid >>> 16) & 255);
  bogusStack[74] = ((aAid >>> 24) & 255);
  const envArray = env.split('|');
  const screen = `{"innerWidth":${envArray[0]},"innerHeight":${envArray[1]},"outerWidth":${envArray[2]},"outerHeight":${envArray[3]},"availWidth":${envArray[4]},"availHeight":${envArray[5]},"sizeWidth":${envArray[6]},"sizeHeight":${envArray[7]},"platform":"${envArray[8]}"}`;
  bogusStack[75] = screen;
  bogusStack[76] = env;
  bogusStack[77] = toUtf8Bytes(env);
  bogusStack[78] = bogusStack[77].length;
  bogusStack[79] = (bogusStack[78] & 255);
  bogusStack[80] = ((bogusStack[78] >>> 8) & 255);
  bogusStack[81] = String(((t3|0)+3) & 0xff) + ",";
  bogusStack[82] = toUtf8Bytes(bogusStack[81]);
  bogusStack[83] = bogusStack[82].length;
  bogusStack[84] = (bogusStack[83] & 255);
  bogusStack[85] = ((bogusStack[83] >>> 8) & 255);
  const ver = aBogusV3Version.split('.')
  const v1 = parseInt(ver[0]||'0',10), v2=parseInt(ver[1]||'0',10), v3=parseInt(ver[2]||'0',10), v4=parseInt(ver[3]||'0',10);
  const rand1 = generateRandom(Math.random(), [v1&255, v2&255]).concat(
    generateRandom2(Math.random(), Math.random(), [v3&255, v4&255])
  );
  bogusStack[86] = rand1.slice();
  let sum = rand1[0]; for (let i=1;i<rand1.length;i++){ sum ^= rand1[i]; }
  const bogusSumIndex = [24,26,27,28,29,30,31,32,33,34,35,36,38,39,40,41,42,43,44,45,46,47,48,49,51,52,53,55,56,57,59,60,61,62,63,64,65,66,67,68,69,70,71,72,73,74,79,80,84,85];
  for (let i=0;i<bogusSumIndex.length;i++){ sum ^= (bogusStack[bogusSumIndex[i]] & 255); }
  bogusStack[87] = sum & 255;
  const signIndex = [34,44,56,61,73,29,70,45,35,49,38,66,51,68,28,48,64,47,30,71,26,55,31,69,59,40,62,63,27,72,41,74,57,52,42,39,33,67,53,43,65,46,36,24,60,32,79,80,84,85];
  let signArray = [];
  for (let i=0;i<signIndex.length;i++) signArray.push( bogusStack[signIndex[i]] & 255 );
  signArray = signArray.concat(bogusStack[77]);
  bogusStack[88] = signArray.slice();
  bogusStack[89] = generateRandom3(Math.random(), Math.random(), [3,82]);
  signArray = signArray.concat(bogusStack[82]);
  signArray.push(sum & 255);
  bogusStack[90] = arrayExtend(signArray);
  const signArray2 = rand1.concat(bogusStack[90]);
  bogusStack[91] = rc4V3Bytes(signArray2, [211]);
  const output = bogusStack[89].concat(bogusStack[91]);
  return customBase64Encode(output, "Dkdpgh2ZmsQB80/MfvV36XI1R45-WUAlEixNLwoqYTOPuzKFjJnry79HbGcaStCe");
}

/**
 * 生成 a_bogus（简化版）：
 * - 使用 RC4(ua) + 自定义 base64 作为 ua 指纹
 * - 将 query|body|uaBase64|env 拼接后做 SHA256
 * - 对哈希与随机头拼接后用另一套 base64 字母表编码
 * 注意：真实算法更复杂（含 SM3/堆栈/RC4 变体等），此处为可运行的 JS 版本，便于统一由 Python 调用。
 */
function generate_a_bogus(query, body, ua, env) {
  try {
    // RC4-ua 指纹
    const rc4KeyBytes = [0, 1, 14];
    const rc4Key = String.fromCharCode.apply(null, rc4KeyBytes);
    const rc4Ua = rc4Encrypt(rc4Key, ua || '');
    const uaBytes = stringToBytes(rc4Ua);
    const b64Alphabet1 = "ckdp1h4ZKsUB80/Mfvw36XIgR25+WQAlEi7NLboqYTOPuzmFjJnryx9HVGDaStCe";
    const uaBase64 = customBase64Encode(uaBytes, b64Alphabet1);

    // 聚合并哈希
    const plain = (query || '') + '|' + (body || '') + '|' + uaBase64 + '|' + (env || '');
    const sha = CryptoJS.SHA256(plain).toString(); // hex
    const headBytes = [211, Math.floor(Math.random()*256), 82, Math.floor(Math.random()*256)];
    const payload = headBytes.concat(hexToBytes(sha));
    const b64Alphabet2 = "Dkdpgh2ZmsQB80/MfvV36XI1R45-WUAlEixNLwoqYTOPuzKFjJnry79HbGcaStCe";
    const bogus = customBase64Encode(payload, b64Alphabet2);
    return bogus;
  } catch (e) {
    return '';
  }
}

module.exports = {
  encryptByType,
  get_authorization,
  get_authorization2,
  generate_a_bogus,
  signABogusV3,
};

