export default {
  title: '二维码生成器',
  desc: '快速生成自定义样式的二维码，支持文本、网址、Wi-Fi、名片等多种格式。',
  tabs: {
    text: '文本',
    url: '网址',
    wifi: 'Wi-Fi',
    vcard: '名片',
    email: '邮箱',
    phone: '电话',
    sms: '短信'
  },
  content: {
    text: '文本内容',
    url: '网址内容',
    wifi: 'Wi-Fi 网络信息',
    vcard: '名片信息',
    email: '邮件信息',
    phone: '拨打号码',
    sms: '发送短信',
    textPlaceholder: '请输入要生成二维码的文本内容',
    urlPlaceholder: 'https://example.com',
    wifiSsid: '网络名称 (SSID)',
    wifiPassword: '密码',
    wifiEncryption: '加密方式',
    vcardName: '姓名',
    vcardOrg: '组织/公司',
    vcardTitle: '职位',
    vcardPhone: '电话',
    vcardEmail: '邮箱',
    vcardAddress: '地址',
    vcardUrl: '个人主页',
    emailTo: '收件人',
    emailSubject: '主题',
    emailBody: '内容',
    phoneNum: '电话号码',
    smsNum: '接收号码',
    smsBody: '短信内容'
  },
  styles: {
    title: '样式设置',
    fgColor: '前景色',
    bgColor: '背景色',
    size: '二维码尺寸',
    errorCorrection: '纠错等级',
    moreStyles: '更多样式'
  },
  preview: {
    title: '二维码预览',
    clear: '清空',
    download: '下载二维码',
    tipsTitle: '小贴士',
    tipsContent: '所有操作在浏览器本地完成，数据不会上传到任何服务器'
  },
  generate: '生成二维码',
  article: {
    introTitle: '工具说明',
    introDesc: '二维码生成器是一款可以将文本、网址、Wi-Fi 账号、名片联系方式等各种信息转化为二维码图片的工具。无需联网上传，保障隐私。',
    badges: ['完全本地处理', '多格式导出', '实时预览', '高容错级别'],
    principle: '利用纯前端算法 qrcode.react 解析输入信息并按国际标准规范进行编码和错误控制，最后绘制为 Canvas 或 SVG，确保生成速度和数据安全。',
    howToUse: '使用说明',
    steps: [
      { title: '选择类型', desc: '在上方导航栏中选择您想要生成的二维码类型（如网址、Wi-Fi 等）。' },
      { title: '输入内容', desc: '根据所选类型填写必要的输入框内容，预览区域会实时渲染您的二维码。' },
      { title: '自定义样式', desc: '展开样式设置，修改前景色、背景色，选择合适的清晰度和容错级别。' },
      { title: '下载导出', desc: '确认无误后，点击下载按钮保存 PNG、SVG 或 JPG 格式图片。' }
    ],
    whatIs: '核心特性',
    whatIsDesc1: '二维码（QR Code）是一维条码的升级，具有更高的数据密度和容错能力。',
    whatIsDesc2: '本工具提供的纯前端生成引擎，不仅保证了超高分辨率的输出，而且不会留下任何云端痕迹。',
    features: [
      { title: '丰富的类型支持', desc: '支持名片 (vCard)、Wi-Fi 网络、短信、电话等。手机扫码直接调用相关系统功能。' },
      { title: '多格式导出', desc: '支持矢量图 SVG 格式导出，满足高端打印场景需求，不会出现模糊问题。' },
      { title: '容错级别可调', desc: '提供 L/M/Q/H 四级纠错能力，选择高容错（H级）允许二维码图案被遮挡 30% 仍能被识别。' },
      { title: '隐私安全', desc: '全在您的浏览器中完成计算生成，非常适合处理敏感信息（如包含密码的 Wi-Fi 码）。' }
    ]
  }
}
