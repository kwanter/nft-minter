// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/token/ERC721/extensions/ERC721Enumerable.sol";
import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/Strings.sol";

/**
 * @title DevragrinNFT
 * @dev ERC-721 NFT with public mint, whitelist mint, max supply, and reveal mechanism.
 * @author devragrin
 */
contract DevragrinNFT is ERC721, ERC721Enumerable, ERC721URIStorage, Ownable {
    using Strings for uint256;

    // ── State ──────────────────────────────────────────────────────────────────
    uint256 public constant MAX_SUPPLY = 1000;
    uint256 public constant MAX_PER_WALLET = 5;
    uint256 public mintPrice = 0.01 ether;
    uint256 public whitelistPrice = 0.005 ether;

    bool public publicMintOpen = false;
    bool public whitelistMintOpen = false;
    bool public revealed = false;

    string private _baseTokenURI;
    string private _hiddenMetadataURI;

    uint256 private _nextTokenId = 1;

    mapping(address => bool) public whitelisted;
    mapping(address => uint256) public mintedPerWallet;

    // ── Events ─────────────────────────────────────────────────────────────────
    event Minted(address indexed to, uint256 tokenId);
    event MintStateChanged(bool publicMint, bool whitelistMint);
    event Revealed(string baseURI);
    event Withdrawn(address indexed to, uint256 amount);

    // ── Constructor ────────────────────────────────────────────────────────────
    constructor(
        string memory hiddenMetadataURI
    ) ERC721("DevragrinNFT", "DVRG") Ownable(msg.sender) {
        _hiddenMetadataURI = hiddenMetadataURI;
    }

    // ── Modifiers ──────────────────────────────────────────────────────────────
    modifier mintCompliance(uint256 quantity) {
        require(quantity > 0, "Quantity must be > 0");
        require(_nextTokenId + quantity - 1 <= MAX_SUPPLY, "Exceeds max supply");
        require(
            mintedPerWallet[msg.sender] + quantity <= MAX_PER_WALLET,
            "Exceeds max per wallet"
        );
        _;
    }

    // ── Public Mint ────────────────────────────────────────────────────────────
    function mint(uint256 quantity) external payable mintCompliance(quantity) {
        require(publicMintOpen, "Public mint not open");
        require(msg.value >= mintPrice * quantity, "Insufficient ETH");

        _mintBatch(msg.sender, quantity);
    }

    // ── Whitelist Mint ─────────────────────────────────────────────────────────
    function whitelistMint(
        uint256 quantity
    ) external payable mintCompliance(quantity) {
        require(whitelistMintOpen, "Whitelist mint not open");
        require(whitelisted[msg.sender], "Not whitelisted");
        require(msg.value >= whitelistPrice * quantity, "Insufficient ETH");

        _mintBatch(msg.sender, quantity);
    }

    // ── Owner Functions ────────────────────────────────────────────────────────
    function setMintState(
        bool _publicMint,
        bool _whitelistMint
    ) external onlyOwner {
        publicMintOpen = _publicMint;
        whitelistMintOpen = _whitelistMint;
        emit MintStateChanged(_publicMint, _whitelistMint);
    }

    function setMintPrice(uint256 _price) external onlyOwner {
        mintPrice = _price;
    }

    function setWhitelistPrice(uint256 _price) external onlyOwner {
        whitelistPrice = _price;
    }

    function setWhitelist(
        address[] calldata addresses,
        bool status
    ) external onlyOwner {
        for (uint256 i = 0; i < addresses.length; i++) {
            whitelisted[addresses[i]] = status;
        }
    }

    function reveal(string calldata baseURI) external onlyOwner {
        revealed = true;
        _baseTokenURI = baseURI;
        emit Revealed(baseURI);
    }

    function setHiddenMetadataURI(
        string calldata uri
    ) external onlyOwner {
        _hiddenMetadataURI = uri;
    }

    function withdraw() external onlyOwner {
        uint256 balance = address(this).balance;
        require(balance > 0, "No balance to withdraw");
        (bool success, ) = payable(owner()).call{value: balance}("");
        require(success, "Withdraw failed");
        emit Withdrawn(owner(), balance);
    }

    function ownerMint(
        address to,
        uint256 quantity
    ) external onlyOwner {
        require(_nextTokenId + quantity - 1 <= MAX_SUPPLY, "Exceeds max supply");
        _mintBatch(to, quantity);
    }

    // ── Internal ───────────────────────────────────────────────────────────────
    function _mintBatch(address to, uint256 quantity) internal {
        for (uint256 i = 0; i < quantity; i++) {
            uint256 tokenId = _nextTokenId++;
            _safeMint(to, tokenId);
            emit Minted(to, tokenId);
        }
        mintedPerWallet[to] += quantity;
    }

    // ── Overrides ──────────────────────────────────────────────────────────────
    function tokenURI(
        uint256 tokenId
    ) public view override(ERC721, ERC721URIStorage) returns (string memory) {
        _requireOwned(tokenId);

        if (!revealed) {
            return _hiddenMetadataURI;
        }

        return string(abi.encodePacked(_baseTokenURI, tokenId.toString(), ".json"));
    }

    function _update(
        address to,
        uint256 tokenId,
        address auth
    ) internal override(ERC721, ERC721Enumerable) returns (address) {
        return super._update(to, tokenId, auth);
    }

    function _increaseBalance(
        address account,
        uint128 value
    ) internal override(ERC721, ERC721Enumerable) {
        super._increaseBalance(account, value);
    }

    function supportsInterface(
        bytes4 interfaceId
    )
        public
        view
        override(ERC721, ERC721Enumerable, ERC721URIStorage)
        returns (bool)
    {
        return super.supportsInterface(interfaceId);
    }
}
