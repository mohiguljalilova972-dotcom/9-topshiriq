// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

contract EduChain {
    
    // Diplom yoki Sertifikat strukturasi
    struct Diploma {
        uint256 id;
        address student;
        string studentName;
        string universityName;
        string degree; // Masalan: Bachelor, Master, Certificate
        string major; // Mutaxassislik
        uint256 issueDate;
        bool isVerified;
        address issuedBy;
    }

    uint256 public nextDiplomaId = 1;
    address public owner;

    // Diplomlar reyestri
    mapping(uint256 => Diploma) public diplomas;
    // Talaba adresiga ko'ra diplomi ID lari
    mapping(address => uint256[]) public studentDiplomas;
    // Universitetlar ro'yxati (Faqat ular diplom bera oladi)
    mapping(address => bool) public isUniversity;
    // Ruxsatnomalar (Talaba => Ish beruvchi => Ruxsat bormi)
    mapping(address => mapping(address => bool)) public profileAccess;

    event DiplomaIssued(uint256 indexed id, address indexed student, string degree);
    event AccessGranted(address indexed student, address indexed employer);
    event UniversityAdded(address indexed university);

    modifier onlyOwner() {
        require(msg.sender == owner, "Faqat tizim egasi bajara oladi!");
        _;
    }

    modifier onlyUniversity() {
        require(isUniversity[msg.sender], "Faqat tasdiqlangan universitetlar bajara oladi!");
        _;
    }

    constructor() {
        owner = msg.sender;
        isUniversity[msg.sender] = true; // Owner ham universitet vazifasini bajara oladi boshida
    }

    // 1. Universitetni tizimga qo'shish
    function addUniversity(address _university) public onlyOwner {
        isUniversity[_university] = true;
        emit UniversityAdded(_university);
    }

    // 2. Diplom yoki Sertifikat yaratish (Mint)
    function issueDiploma(
        address _student, 
        string memory _studentName,
        string memory _uniName,
        string memory _degree,
        string memory _major
    ) public onlyUniversity {
        uint256 id = nextDiplomaId++;
        
        diplomas[id] = Diploma({
            id: id,
            student: _student,
            studentName: _studentName,
            universityName: _uniName,
            degree: _degree,
            major: _major,
            issueDate: block.timestamp,
            isVerified: true,
            issuedBy: msg.sender
        });

        studentDiplomas[_student].push(id);
        emit DiplomaIssued(id, _student, _degree);
    }

    // 3. Ish beruvchiga ma'lumotlarni ko'rish uchun ruxsat berish
    function grantAccess(address _employer) public {
        profileAccess[msg.sender][_employer] = true;
        emit AccessGranted(msg.sender, _employer);
    }

    // 4. Diplomni tekshirish (Ochiq funksiya - haqiqiyligini hamma ko'ra oladi)
    function verifyDiploma(uint256 _id) public view returns (Diploma memory) {
        require(diplomas[_id].id != 0, "Bunday ID raqamli diplom topilmadi!");
        return diplomas[_id];
    }

    // 5. Talabaning barcha diplomlarini olish (Faqat ruxsat berilganlar uchun)
    function getStudentDiplomas(address _student) public view returns (Diploma[] memory) {
        require(
            msg.sender == _student || profileAccess[_student][msg.sender],
            "Ushbu talaba ma'lumotlarini o'qish uchun ruxsat yo'q!"
        );

        uint256[] memory ids = studentDiplomas[_student];
        Diploma[] memory result = new Diploma[](ids.length);
        
        for (uint256 i = 0; i < ids.length; i++) {
            result[i] = diplomas[ids[i]];
        }
        
        return result;
    }
}
