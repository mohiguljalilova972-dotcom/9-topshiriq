# RealEstateChain - Ko'chmas Mulk Savdosi Blockchain Tizimi (9-Topshiriq)

Ushbu loyiha uy-joy, yer va ofislarni blokcheynda ro'yxatdan o'tkazish, ularni xavfsiz sotish va tarixini shaffof kuzatish imkonini beradi.

## Asosiy Funksiyalar
1. **Property Registry:** Ko'chmas mulkni (uy, yer, ofis) blokcheyn tizimida asil hujjatlari (hash) bilan ro'yxatdan o'tkazadi.
2. **Ownership Verification:** Har bir mulkning qonuniy egasini hamyon adresi orqali darhol tekshiradi.
3. **Smart Sales:** Mulkni sotuvga qo'yish va "Smart Contract" orqali vositachilarsiz (notarius va h.k.larsiz) sotib olish.
4. **Access Control:** Mulk hujjatlariga (kadastr) kimlar kirishi mumkinligini egalar mustaqil hal qiladi.
5. **Full History (Audit):** Mulkning barcha o'tgan egalari va savdo narxlari zanjiri blokcheynda daxlsiz saqlanadi.

## Texnologik Stack
- **Smart Contract:** Solidity (`RealEstate.sol`)
- **Frontend:** React + Vite
- **Web3:** Ethers.js v6, Web3Modal
- **Host:** GitHub Pages

## Qanday ishga tushiriladi?
1. Remix orqali `RealEstate.sol` ni deploy qiling.
2. Kontrakt manzilini `src/abi.js` dagi `contractAddress` ga qo'ying.
3. `npm install` va `npm run dev` buyruqlarini bering.
