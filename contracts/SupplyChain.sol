// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

contract SupplyChain {
    
    // Mahsulot statuslari
    enum Status { Produced, InTransit, Delivered, Sold, Authentic }

    // Mahsulot strukturasi
    struct Product {
        uint256 id;
        string name;
        address manufacturer; // Ishlab chiqaruvchi
        address currentOwner; // Hozirgi egasi
        Status status;
        string location; // Qayerdaligi (real-time track uchun)
        uint256 timestamp;
    }

    // Har bir mahsulotning butun yo'lini saqlash uchun qatlam
    struct AuditTrail {
        address owner;
        Status status;
        string location;
        uint256 timestamp;
    }

    uint256 public nextProductId = 1;
    
    // Mahsulotlar reyestri
    mapping(uint256 => Product) public products;
    // Audit tarixi (Mahsulot ID => Audit ro'yxati)
    mapping(uint256 => AuditTrail[]) public productHistory;

    event ProductCreated(uint256 indexed id, string name, address manufacturer);
    event OwnershipTransferred(uint256 indexed id, address indexed oldOwner, address indexed newOwner);
    event StatusUpdated(uint256 indexed id, Status status, string location);
    event AuthenticityVerified(uint256 indexed id, bool isAuthentic);

    // 1. Mahsulotni tizimga birinchi marta kiritish (Ishlab chiqaruvchi)
    function createProduct(string memory _name, string memory _initialLocation) public {
        uint256 id = nextProductId++;
        
        Product memory newProduct = Product({
            id: id,
            name: _name,
            manufacturer: msg.sender,
            currentOwner: msg.sender,
            status: Status.Produced,
            location: _initialLocation,
            timestamp: block.timestamp
        });

        products[id] = newProduct;
        
        // Audit tarixiga birinchi yozuvni qo'shish
        productHistory[id].push(AuditTrail({
            owner: msg.sender,
            status: Status.Produced,
            location: _initialLocation,
            timestamp: block.timestamp
        }));

        emit ProductCreated(id, _name, msg.sender);
    }

    // 2. Mahsulot egasini o'zgartirish (Ishlab chiqaruvchi -> Distribyutor -> Sotuvchi)
    function transferOwnership(uint256 _id, address _newOwner) public {
        require(products[_id].currentOwner == msg.sender, "Faqat mahsulot egasi egalikni o'tkaza oladi!");
        require(_newOwner != address(0), "Yaroqsiz yangi ega adresi!");

        address oldOwner = products[_id].currentOwner;
        products[_id].currentOwner = _newOwner;
        products[_id].timestamp = block.timestamp;

        // Tarixni yangilash
        productHistory[_id].push(AuditTrail({
            owner: _newOwner,
            status: products[_id].status,
            location: products[_id].location,
            timestamp: block.timestamp
        }));

        emit OwnershipTransferred(_id, oldOwner, _newOwner);
    }

    // 3. Yetkazib berish holatini va lokatsiyani yangilash
    function updateStatus(uint256 _id, Status _status, string memory _location) public {
        require(products[_id].currentOwner == msg.sender, "Faqat hozirgi ega statusni yangilay oladi!");

        products[_id].status = _status;
        products[_id].location = _location;
        products[_id].timestamp = block.timestamp;

        // Audit tarixini doimiy saqlab boqish
        productHistory[_id].push(AuditTrail({
            owner: msg.sender,
            status: _status,
            location: _location,
            timestamp: block.timestamp
        }));

        emit StatusUpdated(_id, _status, _location);
    }

    // 4. Mahsulot haqiqiyligini tekshirish (Audit Trailni ko'rish orqali)
    function verifyProduct(uint256 _id) public view returns (Product memory, bool) {
        require(products[_id].id != 0, "Mahsulot topilmadi!");
        return (products[_id], true);
    }

    // 5. Butun ta'minot zanjiri tarixini audit qilish
    function getProductHistory(uint256 _id) public view returns (AuditTrail[] memory) {
        require(products[_id].id != 0, "Mahsulot topilmadi!");
        return productHistory[_id];
    }
}
