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
  empty: {
    title: 'Generate QR Code',
    desc: 'Select a type on the left panel and input content to preview your QR code here in real time.'
  },
  article: {
    introTitle: 'Tool Overview',
    introDesc: 'Generate QR codes 100% locally for URLs, text, Wi-Fi networks, vCards, email, phone numbers, and SMS messages. No data is ever uploaded to any server, and the generated code updates in real time as you type.',
    badges: ['100% Local', 'Multi-format Export', 'Real-time Preview', 'High Error Correction'],
    principle: 'Purely local generation for privacy protection',
    howToUse: 'FAQ',
    steps: [
      { title: 'Is my data secure?', desc: 'Absolutely. All QR codes are generated directly inside your browser. We never save your texts, Wi-Fi passwords, or vCard details. It even works completely offline.' },
      { title: 'Will the downloaded QR code be blurry?', desc: 'For the highest clarity, you can download the SVG vector format. It will remain perfectly sharp no matter how much you scale it up, making it ideal for print or large posters. For regular use, PNG is perfectly fine.' },
      { title: 'What is Error Correction Level?', desc: 'It determines if the QR code can still be scanned when partially obscured or damaged. If you want to place a logo in the center or print it on a surface prone to wear, we recommend choosing Q (25%) or H (30%).' },
      { title: 'Can scanning a Wi-Fi QR code connect me directly?', desc: 'Yes. Most modern smartphone cameras (iOS, Android) will automatically prompt you to join the network without needing to manually type the password.' }
    ],
    whatIs: 'Use Cases',
    whatIsDesc1: 'A simple scan can trigger a variety of convenient actions.',
    whatIsDesc2: 'Beyond just opening URLs, QR codes can seamlessly integrate with your device\'s native functions. A well-designed code with the right error correction level can be scanned from posters, business cards, menus, and product packaging.',
    features: [
      { title: 'Wi-Fi Sharing', desc: 'Allow guests to join your network instantly by scanning, avoiding complex verbal password dictation.' },
      { title: 'vCard Exchange', desc: 'At conferences or meetings, others can scan your code to save your contact details directly to their phonebook.' },
      { title: 'Direct Email/SMS', desc: 'Scanning automatically opens the mail or messaging app with the recipient and predefined message already filled in.' },
      { title: 'Vector Printing', desc: 'Download a lossless SVG file for your print shop to avoid jagged edges or pixelation.' },
      { title: 'Custom Colors', desc: 'Apply brand colors to the QR modules while keeping enough contrast for reliable scanning.' },
      { title: 'High Error Correction', desc: 'Choose Q or H error correction so the code stays scannable even with a logo overlay or minor damage.' }
    ]
  }
}
