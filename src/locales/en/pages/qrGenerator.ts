export default {
  title: 'QR Code Generator',
  desc: 'Quickly generate custom-styled QR codes supporting text, URLs, Wi-Fi, vCards, and more.',
  tabs: {
    text: 'Text',
    url: 'URL',
    wifi: 'Wi-Fi',
    vcard: 'vCard',
    email: 'Email',
    phone: 'Phone',
    sms: 'SMS'
  },
  content: {
    text: 'Text Content',
    url: 'URL Content',
    wifi: 'Wi-Fi Network',
    vcard: 'vCard Details',
    email: 'Email Details',
    phone: 'Phone Number',
    sms: 'SMS Message',
    textPlaceholder: 'Enter text to generate QR code',
    urlPlaceholder: 'https://example.com',
    wifiSsid: 'Network Name (SSID)',
    wifiPassword: 'Password',
    wifiEncryption: 'Encryption',
    vcardName: 'Name',
    vcardOrg: 'Organization',
    vcardTitle: 'Title',
    vcardPhone: 'Phone',
    vcardEmail: 'Email',
    vcardAddress: 'Address',
    vcardUrl: 'Website',
    emailTo: 'To',
    emailSubject: 'Subject',
    emailBody: 'Body',
    phoneNum: 'Phone Number',
    smsNum: 'Phone Number',
    smsBody: 'Message'
  },
  styles: {
    title: 'Style Settings',
    fgColor: 'Foreground',
    bgColor: 'Background',
    size: 'QR Code Size',
    errorCorrection: 'Error Correction',
    moreStyles: 'More Styles'
  },
  preview: {
    title: 'QR Code Preview',
    clear: 'Clear',
    download: 'Download QR Code',
    tipsTitle: 'Tips',
    tipsContent: 'All operations are done locally in your browser. No data is uploaded to any server.'
  },
  generate: 'Generate QR Code',
  article: {
    introTitle: 'Tool Overview',
    introDesc: 'QR Code Generator is a tool that converts various types of information such as text, URLs, Wi-Fi credentials, and vCards into QR code images. No internet upload is required, ensuring your privacy.',
    badges: ['100% Local', 'Multi-format Export', 'Real-time Preview', 'High Error Correction'],
    principle: 'Uses the qrcode.react frontend algorithm to parse input information and encode it according to international standards, rendering it as a Canvas or SVG for maximum speed and data security.',
    howToUse: 'How to Use',
    steps: [
      { title: 'Select Type', desc: 'Choose the type of QR code you want to generate (e.g., URL, Wi-Fi) from the top navigation bar.' },
      { title: 'Enter Content', desc: 'Fill in the required fields for the selected type. The preview area will render your QR code in real-time.' },
      { title: 'Customize Styles', desc: 'Expand the style settings to change foreground and background colors, size, and error correction level.' },
      { title: 'Download & Export', desc: 'Once confirmed, click the download button to save the image in PNG, SVG, or JPG format.' }
    ],
    whatIs: 'Core Features',
    whatIsDesc1: 'A QR code is a highly dense two-dimensional barcode capable of storing rich data and offering error-correction.',
    whatIsDesc2: 'This tool provides a pure client-side generation engine, ensuring high resolution and keeping your data strictly on your device.',
    features: [
      { title: 'Rich Type Support', desc: 'Supports vCards, Wi-Fi networks, SMS, phone numbers, and more. Mobile scans can directly invoke system functions.' },
      { title: 'Multi-format Export', desc: 'Supports SVG vector export for high-end printing scenarios without pixelation.' },
      { title: 'Adjustable Error Correction', desc: 'Provides L/M/Q/H error correction levels. High (H) allows the QR code to be readable even if 30% obscured.' },
      { title: 'Privacy Secure', desc: 'All generation happens in your browser, making it perfect for sensitive information like Wi-Fi passwords.' }
    ]
  }
}
