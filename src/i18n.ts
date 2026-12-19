export type Lang = 'en' | 'ml'

export const LANGS: { id: Lang; label: string }[] = [
  { id: 'en', label: 'EN' },
  { id: 'ml', label: 'മലയാളം' },
]

type Dict = Record<string, string>

// Keys are the English text. Missing keys fall back to English.
const ML: Dict = {
  'Step {n} of 4': 'ഘട്ടം {n} / 4',
  'All steps done': 'എല്ലാ ഘട്ടങ്ങളും കഴിഞ്ഞു',
  'Done': 'പൂർത്തിയായി',
  'Skip for now, the office adds shops later': 'ഇപ്പോൾ സ്കിപ്പ് ചെയ്യൂ, കടകൾ ഓഫീസ് പിന്നീട് ചേർക്കും',
  'Checking your details': 'നിങ്ങളുടെ വിവരങ്ങൾ നോക്കുന്നു',
  "Today's dispatch": 'ഇന്നത്തെ ഡിസ്പാച്ച്',
  'T-shirts': 'ടി-ഷർട്ട്',
  'Shirts': 'ഷർട്ട്',
  'Van': 'വാൻ',
  'Packed': 'പാക്ക് ചെയ്തു',
  'Loading': 'കയറ്റുന്നു',
  '{d} district': '{d} ജില്ല',
  'Demo: type any 6 digits, like 482913.': 'ഡെമോ: ഏതെങ്കിലും 6 അക്കം ടൈപ്പ് ചെയ്യൂ, ഉദാ. 482913.',
  'Thiruvananthapuram': 'തിരുവനന്തപുരം',
  'Kollam': 'കൊല്ലം',
  'Pathanamthitta': 'പത്തനംതിട്ട',
  'Alappuzha': 'ആലപ്പുഴ',
  'Kottayam': 'കോട്ടയം',
  'Idukki': 'ഇടുക്കി',
  'Ernakulam': 'എറണാകുളം',
  'Thrissur': 'തൃശ്ശൂർ',
  'Palakkad': 'പാലക്കാട്',
  'Malappuram': 'മലപ്പുറം',
  'Kozhikode': 'കോഴിക്കോട്',
  'Wayanad': 'വയനാട്',
  'Kannur': 'കണ്ണൂർ',
  'Kasaragod': 'കാസർഗോഡ്',
  Approved: 'അംഗീകരിച്ചു',
  'Need help?': 'സഹായം വേണോ?',
  'WhatsApp the office': 'ഓഫീസിൽ WhatsApp ചെയ്യൂ',

  'Invited by Kuppayam office': 'കുപ്പായം ഓഫീസ് ക്ഷണിച്ചു',
  'Welcome to the': 'സ്വാഗതം,',
  'Kuppayam team.': 'കുപ്പായം ടീമിലേക്ക്.',
  "Sign in with the mobile number the office invited. We'll send you a 6-digit code.":
    'ഓഫീസ് ക്ഷണിച്ച മൊബൈൽ നമ്പർ ഉപയോഗിച്ച് സൈൻ ഇൻ ചെയ്യൂ. ഞങ്ങൾ 6 അക്ക കോഡ് അയയ്ക്കും.',
  'Mobile number': 'മൊബൈൽ നമ്പർ',
  'Just the 10 digits. +91 is added.': '10 അക്കം മാത്രം മതി. +91 തനിയെ ചേരും.',
  'Your district': 'നിങ്ങളുടെ ജില്ല',
  "These shops are in your district. Untick any that aren't yours.": 'ഈ കടകൾ നിങ്ങളുടെ ജില്ലയിലാണ്. നിങ്ങളുടേതല്ലാത്തവ ഒഴിവാക്കൂ.',
  'The office will check your details and shops.': 'ഓഫീസ് നിങ്ങളുടെ വിവരങ്ങളും കടകളും പരിശോധിക്കും.',
  '{n} shops': '{n} കടകൾ',
  '1 shop': '1 കട',
  'Office adds later': 'ഓഫീസ് പിന്നീട് ചേർക്കും',
  '10-digit number': '10 അക്ക നമ്പർ',
  'Type your full name': 'നിങ്ങളുടെ മുഴുവൻ പേര്',
  'Choose your district': 'ജില്ല തിരഞ്ഞെടുക്കൂ',
  'Please pick your district.': 'ജില്ല തിരഞ്ഞെടുക്കൂ.',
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
  'The office uses your name and district to match you with the right shops.':
    'നിങ്ങളുടെ പേരും ജില്ലയും നോക്കിയാണ് ഓഫീസ് ശരിയായ കടകൾ നൽകുന്നത്.',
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

  "WHOLESALE · MEN'S WEAR": 'മൊത്തവ്യാപാരം · പുരുഷ വസ്ത്രങ്ങൾ',
  "Men's wear for Kerala shops.": 'കേരളത്തിലെ കടകൾക്ക് പുരുഷ വസ്ത്രങ്ങൾ.',
  'Sent to shops by courier, bus parcel or lorry.': 'കൊറിയർ, ബസ് പാഴ്സൽ, ലോറി വഴി കടകളിലെത്തും.',
  'KEEPS YOUR ACCOUNT SAFE': 'അക്കൗണ്ട് സുരക്ഷിതം',
  'Only your phone can sign in.': 'നിങ്ങളുടെ ഫോണിൽ മാത്രം സൈൻ ഇൻ.',
  'No password to remember.': 'പാസ്‌വേഡ് ഓർക്കേണ്ടതില്ല.',
  'WHY WE ASK': 'എന്തിന് ചോദിക്കുന്നു',
  'One district, one shop list.': 'ഒരു ജില്ല, ഒരു കട ലിസ്റ്റ്.',
  'Shops in other districts go to other staff.': 'മറ്റ് ജില്ലകളിലെ കടകൾ മറ്റ് സ്റ്റാഫിനാണ്.',
  'YOUR SHOPS': 'നിങ്ങളുടെ കടകൾ',
  '{N} shops, all yours.': '{n} കടകൾ, എല്ലാം നിങ്ങളുടേത്.',
  'Their orders come to you by phone or WhatsApp.': 'ഇവരുടെ ഓർഡറുകൾ ഫോണിലോ WhatsApp-ലോ നിങ്ങൾക്ക് വരും.',
  'One shop, all yours.': 'ഒരു കട, നിങ്ങളുടേത്.',
  'You see orders, chats and payments for your shop only.':
    'നിങ്ങളുടെ കടയുടെ ഓർഡറും ചാറ്റും പണമിടപാടും മാത്രമേ കാണൂ.',
  'You see orders, chats and payments once the office adds your shops.':
    'ഓഫീസ് കടകൾ ചേർത്താൽ അവയുടെ ഓർഡറും ചാറ്റും പണമിടപാടും കാണാം.',
  'Your shops come later.': 'കടകൾ പിന്നീട് വരും.',
  'The office adds them after approval.': 'അംഗീകാരത്തിന് ശേഷം ഓഫീസ് ചേർക്കും.',
  'The office will add your shops soon.': 'ഓഫീസ് ഉടൻ കടകൾ ചേർക്കും.',
  'WHAT HAPPENS NEXT': 'ഇനി എന്ത്',
  'Next, the office checks.': 'ഇനി ഓഫീസ് പരിശോധിക്കും.',
  "You'll get an SMS once you're in. No need to call.": 'അംഗീകരിച്ചാൽ SMS വരും. വിളിക്കേണ്ടതില്ല.',
  'DAY ONE': 'ആദ്യ ദിവസം',
  'Your shops are ready.': 'നിങ്ങളുടെ കടകൾ തയ്യാർ.',
  'Your shop is ready.': 'നിങ്ങളുടെ കട തയ്യാർ.',
  "You're all set, {name}.": 'എല്ലാം തയ്യാർ, {name}.',
}

const DICTS: Record<Lang, Dict> = { en: {}, ml: ML }

export function makeT(lang: Lang) {
  return (key: string, vars: Record<string, string | number> = {}) => {
    let s = DICTS[lang][key] ?? key
    for (const [k, v] of Object.entries(vars)) s = s.split(`{${k}}`).join(String(v))
    return s.replace(/'/g, '\u2019')
  }
}

export type T = ReturnType<typeof makeT>
