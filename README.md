# LogisticsChain - Blockchain Supply Chain Tracker (8-Topshiriq)

Ushbu loyiha mahsulotlarning ishlab chiqaruvchidan iste'molchigacha bo'lgan butun yo'lini blokcheyn orqali shaffof kuzatish imkonini beradi.

## Asosiy Funksiyalar
- **Product Entry:** Ishlab chiqaruvchi mahsulotni blokcheynga birinchi marta kiritadi.
- **Ownership Transfer:** Mahsulotning egasini o'zgartirish (Ishlab chiqaruvchi -> Distribyutor -> Sotuvchi).
- **Real-time Status:** Mahsulot qayerdaligi va uning holati (InTransit, Delivered va h.k.) real vaqtda yangilanadi.
- **Audit Trail:** Mahsulotning butun tarixi Blokcheynda o'zgarmas holda saqlanadi.
- **Verification:** Mahsulot ID raqami orqali uning haqiqiy ekanligini istalgan odam tekshira oladi.

## Texnologik Stack
- **Smart Contract:** Solidity (`SupplyChain.sol`)
- **Frontend:** React + Vite
- **Web3:** Ethers.js v6, Web3Modal
- **Host:** GitHub Pages

## Qanday ishga tushiriladi?
1. Remix orqali `SupplyChain.sol` ni deploy qiling.
2. Kontrakt manzilini `src/abi.js` dagi `contractAddress` ga qo'ying.
3. `npm install` va `npm run dev` buyruqlarini bering.
