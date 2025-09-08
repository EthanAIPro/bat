// 原始代码结构分析和模块拆分示例

/**
 * 1. 原始打包后的代码结构
 */

// 主模块 - 包含所有导出定义
var mainModule = {};
__webpack_require__.r(mainModule);
__webpack_require__.d(mainModule, {
  // 浏览器检测相关
  addFetchCrossHeaderHandler: () => lk,
  checkTabActived: () => fv,
  
  // 音频处理相关  
  requestStartTTSStream: () => Sk,
  requestStopTTSStream: () => Ek,
  requestTTSAudio: () => vk,
  
  // 侧边栏相关
  openSidePanelHandler: () => tk,
  closeSidePanelHandler: () => B_,
  toggleSidePanelHandler: () => rk,
});

// 依赖模块加载 - 这些是拆分边界
var utils = __webpack_require__(444557),        // 工具函数模块
  uaParser = __webpack_require__(707685),       // UA解析器模块  
  browserDetector = __webpack_require__(904898); // 浏览器检测模块

/**
 * 2. 基于功能的模块拆分方案
 */

// === 浏览器检测模块 (moduleId: 100001) ===
function browserDetectionModule() {
  var utils = __webpack_require__(444557);
  var uaParser = __webpack_require__(707685);
  
  let platformCache;
  let iosCache;
  
  const isBrowser = "undefined" != typeof window;
  
  const getUserAgent = () => {
    var e, t;
    return "string" == typeof (null === (e = globalThis.navigator) || void 0 === e ? void 0 : e.userAgent)
      ? null === (t = globalThis.navigator) || void 0 === t ? void 0 : t.userAgent
      : "";
  };
  
  const isMobile = () => {
    if (void 0 === platformCache) {
      platformCache = uaParser.getParser(getUserAgent()).getPlatformType(!0).includes("mobile");
    }
    return platformCache;
  };
  
  const isIOS = () => {
    if (void 0 === iosCache) {
      const e = getUserAgent(),
        t = /iPad|iPhone|iPod/.test(e),
        n = e.includes("Macintosh") && isBrowser && "ontouchstart" in document.documentElement;
      iosCache = t || n;
    }
    return iosCache;
  };
  
  const isEdge = () => /edge?\//.test(getUserAgent().toLowerCase());
  const isSafari = () => getUserAgent().indexOf("Safari") > -1 && -1 === getUserAgent().indexOf("Chrome");
  
  return {
    isBrowser,
    getUserAgent,
    isMobile,
    isIOS,
    isEdge,
    isSafari
  };
}

// === 数据处理模块 (moduleId: 100002) ===
function dataProcessingModule() {
  var isString = __webpack_require__(728159);
  var isNumber = __webpack_require__(441967);
  var utils = __webpack_require__(444557);
  
  // 递归扁平化对象
  const flattenObject = (obj, prefix) => {
    let result = {};
    Object.keys(obj).forEach((key) => {
      const value = obj[key];
      const newKey = prefix ? `${prefix}.${key}` : key;
      if ("object" == typeof value) {
        result = utils.merge(result, flattenObject(value, newKey));
      } else {
        result[newKey] = value;
      }
    });
    return result;
  };
  
  // 分类对象属性
  function categorizeObject(obj) {
    const flattened = flattenObject(obj);
    const metrics = {};
    const categories = {};
    
    for (const key in flattened) {
      const value = flattened[key];
      if (isNumber(value)) {
        metrics[key] = value;
      } else {
        try {
          categories[key] = isString(value) ? value : JSON.stringify(value);
        } catch (e) {
          // 忽略序列化错误
        }
      }
    }
    
    return { metrics, categories };
  }
  
  return {
    flattenObject,
    categorizeObject
  };
}

// === 音频处理模块 (moduleId: 100003) ===
function audioProcessingModule() {
  var utils = __webpack_require__(444557);
  
  // TTS流处理
  const requestStartTTSStream = () => {
    // TTS流开始逻辑
    console.log('Starting TTS stream...');
  };
  
  const requestStopTTSStream = () => {
    // TTS流停止逻辑
    console.log('Stopping TTS stream...');
  };
  
  const requestTTSAudio = () => {
    // TTS音频请求逻辑
    console.log('Requesting TTS audio...');
  };
  
  return {
    requestStartTTSStream,
    requestStopTTSStream, 
    requestTTSAudio
  };
}

// === 侧边栏管理模块 (moduleId: 100004) ===
function sidePanelModule() {
  var utils = __webpack_require__(444557);
  
  const openSidePanelHandler = () => {
    console.log('Opening side panel...');
  };
  
  const closeSidePanelHandler = () => {
    console.log('Closing side panel...');
  };
  
  const toggleSidePanelHandler = () => {
    console.log('Toggling side panel...');
  };
  
  return {
    openSidePanelHandler,
    closeSidePanelHandler,
    toggleSidePanelHandler
  };
}

/**
 * 3. Webpack配置示例 - 实现基于require边界的代码分割
 */
const webpackConfig = {
  optimization: {
    splitChunks: {
      chunks: 'all',
      cacheGroups: {
        // 浏览器检测相关代码
        browserDetection: {
          name: 'browser-detection',
          test: /browser|ua-parser|platform/,
          priority: 20,
          chunks: 'all'
        },
        
        // 音频处理相关代码
        audioProcessing: {
          name: 'audio-processing', 
          test: /tts|audio|stream/,
          priority: 20,
          chunks: 'all'
        },
        
        // 数据处理相关代码
        dataProcessing: {
          name: 'data-processing',
          test: /flatten|categorize|metrics/,
          priority: 20,
          chunks: 'all'
        },
        
        // 侧边栏相关代码
        sidePanel: {
          name: 'side-panel',
          test: /side.*panel|panel/,
          priority: 20,
          chunks: 'all'
        },
        
        // 通用工具库
        vendor: {
          name: 'vendor',
          test: /[\\/]node_modules[\\/]/,
          priority: 10,
          chunks: 'all'
        }
      }
    }
  }
};

/**
 * 4. 动态导入实现 - 利用require边界实现懒加载
 */

// 懒加载浏览器检测模块
async function loadBrowserDetection() {
  const module = await import(/* webpackChunkName: "browser-detection" */ './browser-detection');
  return module.default;
}

// 懒加载音频处理模块  
async function loadAudioProcessing() {
  const module = await import(/* webpackChunkName: "audio-processing" */ './audio-processing');
  return module.default;
}

// 条件加载示例
async function conditionalModuleLoading() {
  // 只在需要时加载特定功能模块
  if (needsBrowserDetection) {
    const browserDetector = await loadBrowserDetection();
    return browserDetector.isMobile();
  }
  
  if (needsAudioProcessing) {
    const audioProcessor = await loadAudioProcessing();
    audioProcessor.requestStartTTSStream();
  }
}

/**
 * 5. 模块拆分的收益分析
 */
const splitBenefits = {
  // 原始单一bundle
  original: {
    size: '2.5MB',
    initialLoad: '2.5MB', 
    cacheEfficiency: 'Low - 整个bundle失效'
  },
  
  // 拆分后的bundle
  split: {
    main: '500KB',
    browserDetection: '150KB',
    audioProcessing: '300KB', 
    dataProcessing: '200KB',
    sidePanel: '250KB',
    vendor: '1.1MB',
    
    initialLoad: '500KB + 1.1MB = 1.6MB',
    lazyLoad: '按需加载其他模块',
    cacheEfficiency: 'High - 独立缓存失效'
  }
};

export {
  browserDetectionModule,
  dataProcessingModule,
  audioProcessingModule,
  sidePanelModule,
  webpackConfig,
  loadBrowserDetection,
  loadAudioProcessing,
  conditionalModuleLoading,
  splitBenefits
};