// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

contract RealEstate {
    
    // Mulk turlari
    enum PropertyType { House, Land, Office, Apartment }

    // Mulk strukturasi
    struct Property {
        uint256 id;
        string location;
        PropertyType propertyType;
        address payable currentOwner;
        uint256 price;
        bool isForSale;
        string documentHash; // Kadastr hujjatlari (IPFS yoki maxfiy hash)
        uint256 registrationDate;
    }

    // Savdo tarixi strukturasi
    struct SaleHistory {
        address from;
        address to;
        uint256 price;
        uint256 timestamp;
    }

    uint256 public nextPropertyId = 1;

    // Mulklar reyestri
    mapping(uint256 => Property) public properties;
    // Mulk tarixi (ID => Tarix ro'yxati)
    mapping(uint256 => SaleHistory[]) public propertyHistory;
    // Ruxsatnomalar (ID => (User => Ruxsat bormi))
    mapping(uint256 => mapping(address => bool)) public documentAccess;

    event PropertyRegistered(uint256 indexed id, string location, address owner);
    event PropertyListed(uint256 indexed id, uint256 price);
    event PropertySold(uint256 indexed id, address indexed oldOwner, address indexed newOwner, uint256 price);
    event AccessGranted(uint256 indexed id, address indexed user);

    modifier onlyOwner(uint256 _id) {
        require(properties[_id].currentOwner == msg.sender, "Siz ushbu mulkning egasi emassiz!");
        _;
    }

    // 1. Ko'chmas mulkni blokcheynda ro'yxatdan o'tkazish
    function registerProperty(
        string memory _location, 
        PropertyType _type, 
        string memory _docHash
    ) public {
        uint256 id = nextPropertyId++;
        
        properties[id] = Property({
            id: id,
            location: _location,
            propertyType: _type,
            currentOwner: payable(msg.sender),
            price: 0,
            isForSale: false,
            documentHash: _docHash,
            registrationDate: block.timestamp
        });

        // Birinchi egalik tarixini yozish
        propertyHistory[id].push(SaleHistory({
            from: address(0),
            to: msg.sender,
            price: 0,
            timestamp: block.timestamp
        }));

        emit PropertyRegistered(id, _location, msg.sender);
    }

    // 2. Mulkni sotuvga qo'yish
    function listForSale(uint256 _id, uint256 _price) public onlyOwner(_id) {
        require(_price > 0, "Narx 0 dan katta bo'lishi kerak!");
        properties[_id].price = _price;
        properties[_id].isForSale = true;
        
        emit PropertyListed(_id, _price);
    }

    // 3. Mulkni sotib olish
    function buyProperty(uint256 _id) public payable {
        Property storage prop = properties[_id];
        require(prop.isForSale, "Ushbu mulk sotuvda emas!");
        require(msg.value >= prop.price, "Mablag' yetarli emas!");
        require(prop.currentOwner != msg.sender, "O'zingizning mulkingizni sotib ololmaysiz!");

        address payable oldOwner = prop.currentOwner;
        
        // Pulni sotuvchiga o'tkazish
        oldOwner.transfer(msg.value);

        // Egalikni yangilash
        prop.currentOwner = payable(msg.sender);
        prop.isForSale = false;

        // Savdo tarixini yangilash
        propertyHistory[_id].push(SaleHistory({
            from: oldOwner,
            to: msg.sender,
            price: msg.value,
            timestamp: block.timestamp
        }));

        emit PropertySold(_id, oldOwner, msg.sender, msg.value);
    }

    // 4. Hujjatlarni ko'rish uchun ruxsat berish
    function grantDocumentAccess(uint256 _id, address _user) public onlyOwner(_id) {
        documentAccess[_id][_user] = true;
        emit AccessGranted(_id, _user);
    }

    // 5. Mulkning to'liq tarixini olish
    function getPropertyHistory(uint256 _id) public view returns (SaleHistory[] memory) {
        return propertyHistory[_id];
    }

    // 6. Maxfiy hujjat xeshini tekshirish (Faqat ega yoki ruxsatlilar uchun)
    function getDocumentHash(uint256 _id) public view returns (string memory) {
        require(
            properties[_id].currentOwner == msg.sender || documentAccess[_id][msg.sender],
            "Hujjatlarni ko'rish uchun ruxsat yo'q!"
        );
        return properties[_id].documentHash;
    }
}
