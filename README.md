# EduChain - Blockchain Diploma Verification System (7-Topshiriq)

Ushbu loyiha ta'lim muassasalari va bitiruvchilar uchun diplomlarni blokcheyndan ro'yxatdan o'tkazish va ularning haqiqiyligini tekshirish tizimi hisoblanadi.

## Asosiy Funksiyalar
1. **Universitet Portali:** Tasdiqlangan universitetlar talabalar uchun yangi diplom/sertifikatlarni blokcheynga yozadi.
2. **Global Verifikatsiya:** Har bir diplomning o'ziga xos ID raqami bor, uni istalgan odam (ish beruvchi) tizim orqali tekshira oladi.
3. **Talaba Profili:** Talaba o'zining barcha yutuqlarini hamyon ulanishi orqali bir joyda ko'radi.
4. **Xavfsizlik:** Ma'lumotlar blokcheynda saqlangani sababli ularni o'zgartirish yoki soxtalashtirish imkonsiz.

## Texnologiyalar
- **Smart Contract:** Solidity (`contracts/EduChain.sol`)
- **Frontend:** React + Vite
- **Web3 Integratsiya:** Ethers.js v6, Web3Modal
- **Host:** GitHub Pages

## Qanday ishga tushiriladi?
1. Remix orqali `EduChain.sol` ni deploy qiling.
2. Kontrakt manzilini `src/abi.js` dagi `contractAddress` ga joylang.
3. `npm install` va `npm run dev` buyruqlarini bering.
