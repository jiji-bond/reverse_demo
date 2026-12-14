/* 代理脚本 */
const __node_global__ = global;
const __node_require__ = require;
const __node_buffer_module__ = __node_require__('buffer');
const __node_Module__ = __node_require__('module');
const __node_module_require__ = __node_Module__.prototype.require;
let __node_Buffer__ = __node_buffer_module__.Buffer;
let __node_process__ = process;
let __node_global_ref__ = global;

function __SafeBuffer__(value, encodingOrOffset, length) {
    if (arguments.length === 0) return __node_Buffer__.alloc(0);
    if (typeof value === 'number') return __node_Buffer__.alloc(value);
    if (typeof encodingOrOffset === 'number') return __node_Buffer__.from(value, encodingOrOffset, length);
    return __node_Buffer__.from(value, encodingOrOffset);
}
Object.setPrototypeOf(__SafeBuffer__, __node_Buffer__);
__SafeBuffer__.prototype = __node_Buffer__.prototype;
Object.defineProperty(__SafeBuffer__, 'name', {value: 'Buffer', configurable: true});

const __safe_buffer_module__ = Object.assign({}, __node_buffer_module__);
Object.defineProperty(__safe_buffer_module__, 'Buffer', {
    value: __SafeBuffer__,
    writable: true,
    configurable: true,
    enumerable: true
});

// 是否开启日志
__node_global__.__env_debug__ = false;

function get_envs(proxy_array) {
    for (let i = 0; i < proxy_array.length; i++) {
        let handler = `{
            get: function(target, property, receiver) {
                if (__node_global__.__env_debug__) console.log('方法：get','    对象：${proxy_array[i]}','    属性：',property,'    属性类型：',typeof property,'    属性值类型：',typeof target[property]);
                return target[property];
            },
            set: function(target, property, value, receiver){
                if (__node_global__.__env_debug__) console.log('方法：set','    对象：${proxy_array[i]}','    属性：',property,'    属性类型：',typeof property,'    属性值类型：',typeof target[property]);
                return Reflect.set(...arguments);
            }
        }`;
        eval(`
            try {
                ${proxy_array[i]};
                ${proxy_array[i]} = new Proxy(${proxy_array[i]}, ${handler});
            } catch (e) {
                ${proxy_array[i]} = {};
                ${proxy_array[i]} = new Proxy(${proxy_array[i]}, ${handler});
            }
        `);
    }
}

/* 浏览器环境 */
const __native_to_string__ = new WeakMap();
const __real_function_to_string__ = Function.prototype.toString;

function saf(fn, name) {
    if (typeof fn === 'function') {
        __native_to_string__.set(fn, `function ${name || fn.name || ''}() { [native code] }`);
    }
    return fn;
}

saf(__SafeBuffer__, 'Buffer');
Object.defineProperty(__node_Module__.prototype, 'require', {
    value: saf(function require(id) {
        if (id === 'buffer' || id === 'node:buffer') return __safe_buffer_module__;
        return __node_module_require__.apply(this, arguments);
    }, 'require'),
    writable: true,
    configurable: true
});

Function.prototype.toString = saf(function toString() {
    if (__native_to_string__.has(this)) return __native_to_string__.get(this);
    return __real_function_to_string__.call(this);
}, 'toString');

function internalStack() {
    try {
        return new Error().stack || '';
    } catch (e) {
        return '';
    }
}

function internalOnly(nativeValue) {
    return {
        configurable: true,
        enumerable: false,
        get: function () {
            return internalStack().indexOf('node:internal') !== -1 ? nativeValue : undefined;
        },
        set: function (value) {
            if (value !== undefined) nativeValue = value;
        }
    };
}

Object.defineProperty(__node_global__, 'Buffer', internalOnly(__node_Buffer__));
Object.defineProperty(__node_global__, 'process', internalOnly(__node_process__));
Object.defineProperty(__node_global__, 'global', internalOnly(__node_global_ref__));

const __window__ = {};
Object.defineProperty(__window__, Symbol.toStringTag, {value: 'Window', configurable: true});

function StorageMock() {
    this._data = {};
}
StorageMock.prototype.getItem = saf(function getItem(key) {
    key = String(key);
    return Object.prototype.hasOwnProperty.call(this._data, key) ? this._data[key] : null;
}, 'getItem');
StorageMock.prototype.setItem = saf(function setItem(key, value) {
    this._data[String(key)] = String(value);
}, 'setItem');
StorageMock.prototype.removeItem = saf(function removeItem(key) {
    delete this._data[String(key)];
}, 'removeItem');
StorageMock.prototype.clear = saf(function clear() {
    this._data = {};
}, 'clear');
StorageMock.prototype.key = saf(function key(index) {
    return Object.keys(this._data)[index] || null;
}, 'key');
Object.defineProperty(StorageMock.prototype, 'length', {
    get: function () { return Object.keys(this._data).length; }
});

let __cookie_store__ = '';
const __event_handlers__ = {};

function addEventListenerMock(type, handler) {
    type = String(type);
    if (!__event_handlers__[type]) __event_handlers__[type] = [];
    if (typeof handler === 'function') __event_handlers__[type].push(handler);
}

function removeEventListenerMock(type, handler) {
    type = String(type);
    const handlers = __event_handlers__[type] || [];
    const index = handlers.indexOf(handler);
    if (index > -1) handlers.splice(index, 1);
}

function dispatchEventMock(event) {
    event = event || {type: ''};
    const handlers = (__event_handlers__[event.type] || []).slice();
    handlers.forEach(handler => {
        try { handler.call(this, event); } catch (e) {}
    });
    return true;
}

const __document__ = {
    referrer: '',
    hidden: false,
    mozHidden: false,
    msHidden: false,
    webkitHidden: false,
    visibilityState: 'visible',
    readyState: 'complete',
    title: '东方甄选的抖音直播间 - 抖音直播',
    domain: 'douyin.com',
    URL: 'https://live.douyin.com/80017709309',
    documentURI: 'https://live.douyin.com/80017709309',
    compatMode: 'CSS1Compat',
    characterSet: 'UTF-8',
    charset: 'UTF-8',
    addEventListener: saf(addEventListenerMock, 'addEventListener'),
    removeEventListener: saf(removeEventListenerMock, 'removeEventListener'),
    dispatchEvent: saf(dispatchEventMock, 'dispatchEvent'),
    createEvent: saf(function createEvent(type) {
        return {
            type: type,
            initEvent: saf(function initEvent(eventType) { this.type = eventType; }, 'initEvent'),
            preventDefault: saf(function preventDefault() {}, 'preventDefault'),
            stopPropagation: saf(function stopPropagation() {}, 'stopPropagation')
        };
    }, 'createEvent'),
    createElement: saf(function createElement(tagName) {
        const element = {
            tagName: String(tagName || '').toUpperCase(),
            style: {},
            children: [],
            childNodes: [],
            appendChild: saf(function appendChild() {}, 'appendChild'),
            removeChild: saf(function removeChild() {}, 'removeChild'),
            setAttribute: saf(function setAttribute() {}, 'setAttribute'),
            getAttribute: saf(function getAttribute() { return null; }, 'getAttribute'),
            addEventListener: saf(addEventListenerMock, 'addEventListener'),
            removeEventListener: saf(removeEventListenerMock, 'removeEventListener'),
            getBoundingClientRect: saf(function getBoundingClientRect() {
                return {left: 0, top: 0, right: 0, bottom: 0, width: 0, height: 0};
            }, 'getBoundingClientRect')
        };
        if (String(tagName).toLowerCase() === 'canvas') {
            element.getContext = saf(function getContext() { return null; }, 'getContext');
            element.toDataURL = saf(function toDataURL() { return 'data:image/png;base64,'; }, 'toDataURL');
        }
        return element;
    }, 'createElement'),
    getElementsByTagName: saf(function getElementsByTagName() { return []; }, 'getElementsByTagName'),
    querySelector: saf(function querySelector() { return null; }, 'querySelector'),
    querySelectorAll: saf(function querySelectorAll() { return []; }, 'querySelectorAll')
};

Object.defineProperty(__document__, Symbol.toStringTag, {value: 'HTMLDocument', configurable: true});

Object.defineProperty(__document__, 'cookie', {
    configurable: true,
    enumerable: true,
    get: function () { return __cookie_store__; },
    set: function (value) {
        value = String(value || '');
        const pair = value.split(';')[0];
        const name = pair.split('=')[0];
        let cookies = __cookie_store__ ? __cookie_store__.split('; ') : [];
        cookies = cookies.filter(item => item.split('=')[0] !== name);
        cookies.push(pair);
        __cookie_store__ = cookies.join('; ');
    }
});

__document__.documentElement = __document__.createElement('html');
__document__.body = __document__.createElement('body');
__document__.head = __document__.createElement('head');

const __location__ = {
    href: 'https://live.douyin.com/80017709309',
    protocol: 'https:',
    host: 'live.douyin.com',
    hostname: 'live.douyin.com',
    port: '',
    pathname: '/80017709309',
    search: '',
    hash: '',
    origin: 'https://live.douyin.com',
    toString: saf(function toString() { return this.href; }, 'toString')
};
Object.defineProperty(__location__, Symbol.toStringTag, {value: 'Location', configurable: true});

const __navigator__ = {
    appCodeName: 'Mozilla',
    appName: 'Netscape',
    appVersion: '5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/138.0.0.0 Safari/537.36',
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/138.0.0.0 Safari/537.36',
    platform: 'Win32',
    language: 'zh-CN',
    languages: ['zh-CN', 'zh'],
    product: 'Gecko',
    productSub: '20030107',
    vendor: 'Google Inc.',
    vendorSub: '',
    cookieEnabled: true,
    onLine: true,
    webdriver: false,
    hardwareConcurrency: 8,
    deviceMemory: 8,
    maxTouchPoints: 0,
    plugins: [],
    mimeTypes: [],
    sendBeacon: saf(function sendBeacon() { return true; }, 'sendBeacon'),
    getBattery: saf(function getBattery() { return Promise.resolve({charging: true, level: 1}); }, 'getBattery')
};
Object.defineProperty(__navigator__, Symbol.toStringTag, {value: 'Navigator', configurable: true});

function PluginArray() {}
function MimeTypeArray() {}
saf(PluginArray, 'PluginArray');
saf(MimeTypeArray, 'MimeTypeArray');
PluginArray.prototype.item = saf(function item() { return null; }, 'item');
PluginArray.prototype.namedItem = saf(function namedItem() { return null; }, 'namedItem');
PluginArray.prototype.refresh = saf(function refresh() {}, 'refresh');
Object.defineProperty(PluginArray.prototype, 'length', {get: function () { return 0; }});
Object.defineProperty(PluginArray.prototype, Symbol.toStringTag, {value: 'PluginArray', configurable: true});
MimeTypeArray.prototype.item = saf(function item() { return null; }, 'item');
MimeTypeArray.prototype.namedItem = saf(function namedItem() { return null; }, 'namedItem');
Object.defineProperty(MimeTypeArray.prototype, 'length', {get: function () { return 0; }});
Object.defineProperty(MimeTypeArray.prototype, Symbol.toStringTag, {value: 'MimeTypeArray', configurable: true});
__navigator__.plugins = new PluginArray();
__navigator__.mimeTypes = new MimeTypeArray();

const __screen__ = {width: 1920, height: 1080, availWidth: 1920, availHeight: 1040, colorDepth: 24, pixelDepth: 24};
Object.defineProperty(__screen__, Symbol.toStringTag, {value: 'Screen', configurable: true});
const __history__ = {
    length: 1,
    state: null,
    back: saf(function back() {}, 'back'),
    forward: saf(function forward() {}, 'forward'),
    go: saf(function go() {}, 'go'),
    pushState: saf(function pushState() {}, 'pushState'),
    replaceState: saf(function replaceState() {}, 'replaceState')
};
Object.defineProperty(__history__, Symbol.toStringTag, {value: 'History', configurable: true});
const __performance__ = {
    now: saf(function now() { return Date.now() - 1700000000000; }, 'now'),
    timing: {navigationStart: 1700000000000},
    navigation: {type: 0, redirectCount: 0},
    getEntriesByType: saf(function getEntriesByType() { return []; }, 'getEntriesByType'),
    getEntriesByName: saf(function getEntriesByName() { return []; }, 'getEntriesByName')
};
Object.defineProperty(__performance__, Symbol.toStringTag, {value: 'Performance', configurable: true});

const __crypto__ = __node_require__('crypto').webcrypto;

Object.assign(__window__, {
    window: __window__,
    self: __window__,
    top: __window__,
    parent: __window__,
    frames: __window__,
    document: __document__,
    location: __location__,
    navigator: __navigator__,
    clientInformation: __navigator__,
    screen: __screen__,
    history: __history__,
    performance: __performance__,
    crypto: __crypto__,
    localStorage: new StorageMock(),
    sessionStorage: new StorageMock(),
    addEventListener: saf(addEventListenerMock, 'addEventListener'),
    removeEventListener: saf(removeEventListenerMock, 'removeEventListener'),
    dispatchEvent: saf(dispatchEventMock, 'dispatchEvent'),
    innerWidth: 1920,
    innerHeight: 1080,
    outerWidth: 1920,
    outerHeight: 1080,
    devicePixelRatio: 1,
    fetch: saf(function fetch() { return Promise.reject(new TypeError('Failed to fetch')); }, 'fetch'),
    Headers: saf(function Headers() {}, 'Headers'),
    Request: saf(function Request() {}, 'Request'),
    Response: saf(function Response() {}, 'Response'),
    XMLHttpRequest: saf(function XMLHttpRequest() {}, 'XMLHttpRequest'),
    WebSocket: saf(function WebSocket() {}, 'WebSocket'),
    Image: saf(function Image(width, height) {
        return {
            width: width || 0,
            height: height || 0,
            complete: false,
            naturalWidth: 0,
            naturalHeight: 0,
            src: '',
            onload: null,
            onerror: null,
            addEventListener: saf(function addEventListener() {}, 'addEventListener'),
            removeEventListener: saf(function removeEventListener() {}, 'removeEventListener')
        };
    }, 'Image'),
    PluginArray: PluginArray,
    MimeTypeArray: MimeTypeArray
});

__window__.atob = typeof atob === 'function' ? atob : saf(function atob(str) { return __node_Buffer__.from(str, 'base64').toString('binary'); }, 'atob');
__window__.btoa = typeof btoa === 'function' ? btoa : saf(function btoa(str) { return __node_Buffer__.from(str, 'binary').toString('base64'); }, 'btoa');

function defineGlobal(name, value) {
    Object.defineProperty(__node_global__, name, {
        value: value,
        writable: true,
        configurable: true,
        enumerable: false
    });
}

[
    ['window', __window__],
    ['self', __window__],
    ['top', __window__],
    ['parent', __window__],
    ['frames', __window__],
    ['document', __document__],
    ['location', __location__],
    ['navigator', __navigator__],
    ['screen', __screen__],
    ['history', __history__],
    ['performance', __performance__],
    ['crypto', __crypto__],
    ['localStorage', __window__.localStorage],
    ['sessionStorage', __window__.sessionStorage],
    ['atob', __window__.atob],
    ['btoa', __window__.btoa],
    ['fetch', __window__.fetch],
    ['Headers', __window__.Headers],
    ['Request', __window__.Request],
    ['Response', __window__.Response],
    ['XMLHttpRequest', __window__.XMLHttpRequest],
    ['WebSocket', __window__.WebSocket],
    ['Image', __window__.Image]
    , ['PluginArray', PluginArray]
    , ['MimeTypeArray', MimeTypeArray]
].forEach(function (item) {
    defineGlobal(item[0], item[1]);
});
Object.defineProperty(__node_global__, 'globalThis', {value: __window__, writable: true, configurable: true});

window = __window__;
document = __document__;
location = __location__;
navigator = __navigator__;
screen = __screen__;
history = __history__;
performance = __performance__;
crypto = __crypto__;
localStorage = __window__.localStorage;
sessionStorage = __window__.sessionStorage;
fetch = __window__.fetch;
Headers = __window__.Headers;
Request = __window__.Request;
Response = __window__.Response;
XMLHttpRequest = __window__.XMLHttpRequest;
WebSocket = __window__.WebSocket;
Image = __window__.Image;
PluginArray = __window__.PluginArray;
MimeTypeArray = __window__.MimeTypeArray;
atob = __window__.atob;
btoa = __window__.btoa;

/* 监控 */
get_envs(['window', 'document', 'navigator', 'location', 'history', 'XMLHttpRequest', 'WebSocket', 'fetch', 'crypto', 'atob', 'btoa']);
