export type Lang = 'en' | 'mg' | 'ml'

export const LANGS: { id: Lang; label: string }[] = [
  { id: 'en', label: 'EN' },
  { id: 'mg', label: 'Manglish' },
  { id: 'ml', label: 'മലയാളം' },
]

type Dict = Record<string, string>

// Keys are the English text. Missing keys fall back to English.
const MG: Dict = {
  'Step {n} of 4': 'Step {n} / 4',
  'All steps done': 'Ella steps um kazhinju',
  Approved: 'Approved',
  'Need help?': 'Help venO?',
  'WhatsApp the office': 'Office-il WhatsApp cheyyu',

  'Invited by Kuppayam office': 'Kuppayam office invite cheythu',
  'Welcome to the': 'Swagatham,',
  'Kuppayam team.': 'Kuppayam team-ilekku.',
  "Sign in with the mobile number the office invited. We'll send you a 6-digit code.":
    'Office invite cheytha mobile number vechu sign in cheyyu. Njangal oru 6-digit code ayakkum.',
  'Mobile number': 'Mobile number',
  'From your invite. Wrong number? Just edit it.': 'Invite-il ninnu edutha number. Thettanel edit cheythal mathi.',
  'Enter a 10-digit mobile number.': '10 akkam ulla mobile number kodukku.',
  'Send code': 'Code ayakku',
  'Already joined? The same number logs you in.': 'Munpe join cheythathano? Athe number vechu login aavum.',

  'Code sent by SMS': 'SMS aayi code ayachu',
  'Enter the': 'Aa',
  '6-digit code.': '6-digit code adikku.',
  "Type the code from the SMS to check it's really you.": 'Ningal thanne aano ennu nokkan SMS-ile code type cheyyu.',
  '6-digit code': '6-digit code',
  'Sent to': 'Ayachathu',
  'Change number': 'Number maattu',
  'Verify & continue': 'Verify cheythu munnottu',
  "Didn't get the SMS?": 'SMS kittiyille?',
  'Resend in': 'Veendum ayakkam',
  'Resend code': 'Code veendum ayakku',
  'New code sent.': 'Puthiya code ayachu.',

  'Number verified': 'Number verified',
  'Tell us': 'Ningale',
  'about you.': 'patti parayu.',
  'The office uses your name and area to match you with the right shops.':
    'Ningalude perum area-yum vechaanu office sheriyaya shops match cheyyunnathu.',
  'Your name': 'Ningalude peru',
  'Your area': 'Ningalude area',
  'Pick the district you look after.': 'Ningal nokkunna district select cheyyu.',
  'App language': 'App language',
  Continue: 'Continue',
  Back: 'Back',
  'Please type your name.': 'Peru type cheyyu.',

  'Matched to {area}': '{area}-il match aayi',
  'Shops you': 'Ningal nokkunna',
  'look after.': 'shops.',
  "The office matched these shops to your area. Untick any shop that isn't yours.":
    'Office ee shops ningalude area-yil match cheythu. Ningaludethalla enkil untick cheyyu.',
  'Send to office': 'Office-ilekku ayakku',
  'New shop? You can add it later from Shops.': 'Puthiya shop aano? Pinne Shops-il ninnu add cheyyam.',
  'No shops matched in {area} yet. The office will add them after approval.':
    '{area}-il ithuvare shops match aayittilla. Approval kazhinju office add cheyyum.',
  '{n} of {t} shops selected': '{t}-il {n} shops select cheythu',

  'Waiting for office OK': 'Office OK-kku kaathirikkunnu',
  'Sent to ': 'Ayachu, ',
  'the office.': 'office-ilekku.',
  "The office will check your details and shops. We'll SMS {phone} once you're approved.":
    'Office ningalude details-um shops-um check cheyyum. Approve aayal {phone}-il SMS varum.',
  Name: 'Peru',
  Mobile: 'Mobile',
  Area: 'Area',
  Shops: 'Shops',
  'Okay, got it': 'Sheri, manassilayi',
  'Office hours: Mon–Sat, 9:30 AM – 6:30 PM': 'Office samayam: Thinkal–Shani, 9:30 AM – 6:30 PM',
  'Demo: the office approves you in a moment…': 'Demo: office udane approve cheyyum…',

  'Approved by the office': 'Office approve cheythu',
  "You're in,": 'Ningal team-il,',
  "Your staff ID is {id}. Here's what you'll do in the app every day.":
    'Ningalude staff ID {id}. Ella divasavum app-il cheyyunnathu ithokke aanu.',
  'Take orders in the app': 'Orders app-il edukku',
  'No more notes from phone calls': 'Phone call kazhinju notes ezhuthenda',
  'Share designs on WhatsApp': 'Designs WhatsApp-il share cheyyu',
  'Shop link, new designs and bills': 'Shop link, puthiya designs, bills',
  'See every payment': 'Ella payments-um kaanaam',
  'UPI is matched to the right order': 'UPI sheriyaya order-il match aavum',
  'You see orders, chats and payments for your {n} shops only.':
    'Ningalude {n} shops-nte orders, chats, payments mathrame kaanoo.',
  'Open dashboard': 'Dashboard thurakku',
  'Or start with your first order': 'Allenkil aadyathe order thudangu',
  'This web build covers onboarding. The dashboard is in the Figma prototype.':
    'Ee web build-il onboarding mathram. Dashboard Figma prototype-il undu.',
  'View prototype': 'Prototype kaanu',
  'Start again': 'Veendum thudangu',

  'WELCOME TO THE TEAM': 'TEAM-ILEKKU SWAGATHAM',
  "You're joining Kuppayam.": 'Ningal Kuppayam-il join cheyyunnu.',
  "We make men's T-shirts and shirts for shops across Kerala.":
    'Keralathile shops-nu vendi njangal gents T-shirts-um shirts-um undakkunnu.',
  'CODE SENT BY SMS': 'SMS AAYI CODE AYACHU',
  'A code, just for you.': 'Ningalkku mathram oru code.',
  'We send it by SMS to the number the office invited.': 'Office invite cheytha number-il SMS aayi ayakkum.',
  'YOUR AREA': 'NINGALUDE AREA',
  'Your area brings your shops.': 'Area vechu ningalude shops varum.',
  'Pick your district. The office matches shops in it.': 'District select cheyyu. Athile shops office match cheyyum.',
  'MATCHED TO {AREA}': '{AREA}-IL MATCH AAYI',
  '{N} shops, all yours.': '{n} shops, ellam ningaludethu.',
  "Untick any shop that isn't yours.": 'Ningaludethalla enkil untick cheyyu.',
  'Your shops come later.': 'Shops pinne varum.',
  'The office adds them after approval.': 'Approval kazhinju office add cheyyum.',
  'WAITING FOR OFFICE OK': 'OFFICE OK-KKU KAATHIRIKKUNNU',
  'With the office now.': 'Ippo office-il aanu.',
  "Mon–Sat, 9:30 AM – 6:30 PM. We'll SMS you once approved.":
    'Thinkal–Shani, 9:30 AM – 6:30 PM. Approve aayal SMS varum.',
  'APPROVED BY THE OFFICE': 'OFFICE APPROVE CHEYTHU',
  "You're all set, {name}.": 'Ellam ready, {name}.',
  'Take your first order today.': 'Innu thanne aadyathe order edukku.',
}

const ML: Dict = {
  'Step {n} of 4': 'ഘട്ടം {n} / 4',
  'All steps done': 'എല്ലാ ഘട്ടങ്ങളും കഴിഞ്ഞു',
  Approved: 'അംഗീകരിച്ചു',
  'Need help?': 'സഹായം വേണോ?',
  'WhatsApp the office': 'ഓഫീസിൽ WhatsApp ചെയ്യൂ',

  'Invited by Kuppayam office': 'കുപ്പായം ഓഫീസ് ക്ഷണിച്ചു',
  'Welcome to the': 'സ്വാഗതം,',
  'Kuppayam team.': 'കുപ്പായം ടീമിലേക്ക്.',
  "Sign in with the mobile number the office invited. We'll send you a 6-digit code.":
    'ഓഫീസ് ക്ഷണിച്ച മൊബൈൽ നമ്പർ ഉപയോഗിച്ച് സൈൻ ഇൻ ചെയ്യൂ. ഞങ്ങൾ 6 അക്ക കോഡ് അയയ്ക്കും.',
  'Mobile number': 'മൊബൈൽ നമ്പർ',
  'From your invite. Wrong number? Just edit it.': 'ക്ഷണത്തിലെ നമ്പർ. തെറ്റാണെങ്കിൽ തിരുത്തിയാൽ മതി.',
  'Enter a 10-digit mobile number.': '10 അക്ക മൊബൈൽ നമ്പർ നൽകൂ.',
  'Send code': 'കോഡ് അയയ്ക്കൂ',
  'Already joined? The same number logs you in.': 'മുമ്പേ ചേർന്നതാണോ? അതേ നമ്പർ കൊണ്ട് ലോഗിൻ ആകും.',

  'Code sent by SMS': 'SMS വഴി കോഡ് അയച്ചു',
  'Enter the': 'ആ',
  '6-digit code.': '6 അക്ക കോഡ് നൽകൂ.',
  "Type the code from the SMS to check it's really you.": 'നിങ്ങൾ തന്നെയാണോ എന്ന് ഉറപ്പാക്കാൻ SMS-ലെ കോഡ് ടൈപ്പ് ചെയ്യൂ.',
  '6-digit code': '6 അക്ക കോഡ്',
  'Sent to': 'അയച്ചത്',
  'Change number': 'നമ്പർ മാറ്റൂ',
  'Verify & continue': 'ഉറപ്പാക്കി തുടരൂ',
  "Didn't get the SMS?": 'SMS കിട്ടിയില്ലേ?',
  'Resend in': 'വീണ്ടും അയയ്ക്കാം',
  'Resend code': 'കോഡ് വീണ്ടും അയയ്ക്കൂ',
  'New code sent.': 'പുതിയ കോഡ് അയച്ചു.',

  'Number verified': 'നമ്പർ ഉറപ്പായി',
  'Tell us': 'നിങ്ങളെ',
  'about you.': 'പറ്റി പറയൂ.',
  'The office uses your name and area to match you with the right shops.':
    'നിങ്ങളുടെ പേരും സ്ഥലവും നോക്കിയാണ് ഓഫീസ് ശരിയായ കടകൾ നൽകുന്നത്.',
  'Your name': 'നിങ്ങളുടെ പേര്',
  'Your area': 'നിങ്ങളുടെ സ്ഥലം',
  'Pick the district you look after.': 'നിങ്ങൾ നോക്കുന്ന ജില്ല തിരഞ്ഞെടുക്കൂ.',
  'App language': 'ആപ്പ് ഭാഷ',
  Continue: 'തുടരൂ',
  Back: 'പിന്നോട്ട്',
  'Please type your name.': 'പേര് ടൈപ്പ് ചെയ്യൂ.',

  'Matched to {area}': '{area} ജില്ലയുമായി ചേർത്തു',
  'Shops you': 'നിങ്ങൾ നോക്കുന്ന',
  'look after.': 'കടകൾ.',
  "The office matched these shops to your area. Untick any shop that isn't yours.":
    'ഓഫീസ് ഈ കടകൾ നിങ്ങളുടെ സ്ഥലവുമായി ചേർത്തു. നിങ്ങളുടേതല്ലാത്തവ ഒഴിവാക്കൂ.',
  'Send to office': 'ഓഫീസിലേക്ക് അയയ്ക്കൂ',
  'New shop? You can add it later from Shops.': 'പുതിയ കടയാണോ? പിന്നീട് Shops-ൽ നിന്ന് ചേർക്കാം.',
  'No shops matched in {area} yet. The office will add them after approval.':
    '{area} ജില്ലയിൽ ഇതുവരെ കടകൾ ചേർത്തിട്ടില്ല. അംഗീകാരത്തിന് ശേഷം ഓഫീസ് ചേർക്കും.',
  '{n} of {t} shops selected': '{t}-ൽ {n} കടകൾ തിരഞ്ഞെടുത്തു',

  'Waiting for office OK': 'ഓഫീസ് അനുമതിക്കായി കാത്തിരിക്കുന്നു',
  'Sent to ': 'അയച്ചു,',
  'the office.': 'ഓഫീസിലേക്ക്.',
  "The office will check your details and shops. We'll SMS {phone} once you're approved.":
    'ഓഫീസ് നിങ്ങളുടെ വിവരങ്ങളും കടകളും പരിശോധിക്കും. അംഗീകരിച്ചാൽ {phone} നമ്പറിലേക്ക് SMS വരും.',
  Name: 'പേര്',
  Mobile: 'മൊബൈൽ',
  Area: 'സ്ഥലം',
  Shops: 'കടകൾ',
  'Okay, got it': 'ശരി, മനസ്സിലായി',
  'Office hours: Mon–Sat, 9:30 AM – 6:30 PM': 'ഓഫീസ് സമയം: തിങ്കൾ–ശനി, 9:30 AM – 6:30 PM',
  'Demo: the office approves you in a moment…': 'ഡെമോ: ഓഫീസ് ഉടനെ അംഗീകരിക്കും…',

  'Approved by the office': 'ഓഫീസ് അംഗീകരിച്ചു',
  "You're in,": 'നിങ്ങൾ ടീമിൽ,',
  "Your staff ID is {id}. Here's what you'll do in the app every day.":
    'നിങ്ങളുടെ സ്റ്റാഫ് ID {id}. എല്ലാ ദിവസവും ആപ്പിൽ ചെയ്യുന്നത് ഇവയാണ്.',
  'Take orders in the app': 'ഓർഡറുകൾ ആപ്പിൽ എടുക്കൂ',
  'No more notes from phone calls': 'ഫോൺ വിളിക്ക് ശേഷം കുറിപ്പ് എഴുതേണ്ട',
  'Share designs on WhatsApp': 'ഡിസൈനുകൾ WhatsApp-ൽ പങ്കിടൂ',
  'Shop link, new designs and bills': 'കട ലിങ്ക്, പുതിയ ഡിസൈനുകൾ, ബില്ലുകൾ',
  'See every payment': 'എല്ലാ പണമിടപാടും കാണാം',
  'UPI is matched to the right order': 'UPI ശരിയായ ഓർഡറുമായി ചേരും',
  'You see orders, chats and payments for your {n} shops only.':
    'നിങ്ങളുടെ {n} കടകളുടെ ഓർഡറും ചാറ്റും പണമിടപാടും മാത്രമേ കാണൂ.',
  'Open dashboard': 'ഡാഷ്ബോർഡ് തുറക്കൂ',
  'Or start with your first order': 'അല്ലെങ്കിൽ ആദ്യ ഓർഡർ തുടങ്ങൂ',
  'This web build covers onboarding. The dashboard is in the Figma prototype.':
    'ഈ വെബ് പതിപ്പിൽ ഓൺബോർഡിംഗ് മാത്രം. ഡാഷ്ബോർഡ് Figma പ്രോട്ടോടൈപ്പിലുണ്ട്.',
  'View prototype': 'പ്രോട്ടോടൈപ്പ് കാണൂ',
  'Start again': 'വീണ്ടും തുടങ്ങൂ',

  'WELCOME TO THE TEAM': 'ടീമിലേക്ക് സ്വാഗതം',
  "You're joining Kuppayam.": 'നിങ്ങൾ കുപ്പായത്തിൽ ചേരുന്നു.',
  "We make men's T-shirts and shirts for shops across Kerala.":
    'കേരളത്തിലെ കടകൾക്കായി ഞങ്ങൾ പുരുഷന്മാരുടെ ടീ-ഷർട്ടുകളും ഷർട്ടുകളും ഉണ്ടാക്കുന്നു.',
  'CODE SENT BY SMS': 'SMS വഴി കോഡ് അയച്ചു',
  'A code, just for you.': 'നിങ്ങൾക്ക് മാത്രമായി ഒരു കോഡ്.',
  'We send it by SMS to the number the office invited.': 'ഓഫീസ് ക്ഷണിച്ച നമ്പറിലേക്ക് SMS ആയി അയയ്ക്കും.',
  'YOUR AREA': 'നിങ്ങളുടെ സ്ഥലം',
  'Your area brings your shops.': 'സ്ഥലം നോക്കി നിങ്ങളുടെ കടകൾ വരും.',
  'Pick your district. The office matches shops in it.': 'ജില്ല തിരഞ്ഞെടുക്കൂ. അതിലെ കടകൾ ഓഫീസ് ചേർക്കും.',
  'MATCHED TO {AREA}': '{AREA} ജില്ലയുമായി ചേർത്തു',
  '{N} shops, all yours.': '{n} കടകൾ, എല്ലാം നിങ്ങളുടേത്.',
  "Untick any shop that isn't yours.": 'നിങ്ങളുടേതല്ലാത്തവ ഒഴിവാക്കൂ.',
  'Your shops come later.': 'കടകൾ പിന്നീട് വരും.',
  'The office adds them after approval.': 'അംഗീകാരത്തിന് ശേഷം ഓഫീസ് ചേർക്കും.',
  'WAITING FOR OFFICE OK': 'ഓഫീസ് അനുമതിക്കായി',
  'With the office now.': 'ഇപ്പോൾ ഓഫീസിലാണ്.',
  "Mon–Sat, 9:30 AM – 6:30 PM. We'll SMS you once approved.":
    'തിങ്കൾ–ശനി, 9:30 AM – 6:30 PM. അംഗീകരിച്ചാൽ SMS വരും.',
  'APPROVED BY THE OFFICE': 'ഓഫീസ് അംഗീകരിച്ചു',
  "You're all set, {name}.": 'എല്ലാം തയ്യാർ, {name}.',
  'Take your first order today.': 'ഇന്ന് തന്നെ ആദ്യ ഓർഡർ എടുക്കൂ.',
}

const DICTS: Record<Lang, Dict> = { en: {}, mg: MG, ml: ML }

export function makeT(lang: Lang) {
  return (key: string, vars: Record<string, string | number> = {}) => {
    let s = DICTS[lang][key] ?? key
    for (const [k, v] of Object.entries(vars)) s = s.split(`{${k}}`).join(String(v))
    return s.replace(/'/g, '\u2019')
  }
}

export type T = ReturnType<typeof makeT>
