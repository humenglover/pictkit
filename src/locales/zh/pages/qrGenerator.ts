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
  empty: {
    title: '开始生成二维码',
    desc: '在左侧面板选择类型并输入内容，二维码将在这里实时预览'
  },
  article: {
    introTitle: '工具说明',
    introDesc: '纯本地生成二维码，不会上传到任何服务器，100% 保护您的隐私。',
    badges: ['完全本地处理', '多格式导出', '实时预览', '高容错级别'],
    principle: '纯本地生成，保护隐私',
    howToUse: '常见问题 (FAQ)',
    steps: [
      { title: '我的数据安全吗？', desc: '绝对安全。所有的二维码生成全都在您的浏览器内进行，我们不保存您的文本、Wi-Fi 密码或名片信息。即使断网也能照常使用。' },
      { title: '下载的二维码会模糊吗？', desc: '为了保证最高清晰度，您可以选择下载 SVG 矢量格式，它放大多少倍都非常清晰，适合用于印刷品或巨幅海报。普通使用下载 PNG 即可。' },
      { title: '容错等级是什么意思？', desc: '容错等级决定了二维码被遮挡或损坏后还能否被扫描出来。如果二维码中间需要加 Logo，或者打印容易磨损，建议选择 Q (25%) 或 H (30%)。' },
      { title: '扫描 Wi-Fi 二维码能直接连网吗？', desc: '可以。大多数现代手机 (iOS, Android) 自带的相机扫码后，会直接弹出连接 Wi-Fi 的提示，无需手动输入密码。' }
    ],
    whatIs: '使用场景',
    whatIsDesc1: '通过简单的扫码，可以实现多种快捷操作。',
    whatIsDesc2: '不仅是网址，通过二维码可以完成更多的本地功能交互。',
    features: [
      { title: 'Wi-Fi 共享', desc: '客人来访时，无需口述复杂的密码，直接扫码连网。' },
      { title: '名片交换 (vCard)', desc: '在展会或会议中，对方扫码即可直接将您的联系方式存入手机通讯录。' },
      { title: '邮箱/短信直达', desc: '扫码自动打开邮件或短信应用，并填好收件人和预设内容。' },
      { title: '矢量印刷', desc: '下载无损的 SVG 格式交由印刷厂，不会出现边缘锯齿或像素模糊。' }
    ]
  }
}
