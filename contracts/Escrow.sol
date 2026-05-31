// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title Escrow
 * @notice Simple escrow — buyer deposits, seller delivers, funds release or refund.
 *         No oracles, no admin keys, no upgrade proxies.
 */
contract Escrow {
    enum State { Created, Funded, Released, Refunded }

    struct Deal {
        address buyer;
        address seller;
        uint256 amount;
        State state;
        uint256 createdAt;
    }

    uint256 public nextDealId;
    mapping(uint256 => Deal) public deals;

    event DealCreated(uint256 indexed dealId, address indexed buyer, address indexed seller, uint256 amount);
    event DealFunded(uint256 indexed dealId, uint256 amount);
    event DealReleased(uint256 indexed dealId, address indexed seller, uint256 amount);
    event DealRefunded(uint256 indexed dealId, address indexed buyer, uint256 amount);

    /**
     * @notice Create a new escrow deal. Seller is set at creation.
     * @param _seller The address that will receive funds upon release.
     */
    function createDeal(address _seller) external payable {
        require(_seller != address(0), "zero address");
        require(_seller != msg.sender, "buyer == seller");
        require(msg.value > 0, "must deposit");

        uint256 dealId = nextDealId++;
        deals[dealId] = Deal({
            buyer: msg.sender,
            seller: _seller,
            amount: msg.value,
            state: State.Funded,
            createdAt: block.timestamp
        });

        emit DealCreated(dealId, msg.sender, _seller, msg.value);
        emit DealFunded(dealId, msg.value);
    }

    /**
     * @notice Release funds to the seller. Only buyer can call.
     */
    function release(uint256 _dealId) external {
        Deal storage deal = deals[_dealId];
        require(deal.buyer == msg.sender, "not buyer");
        require(deal.state == State.Funded, "not funded");

        deal.state = State.Released;
        uint256 amount = deal.amount;

        (bool ok, ) = deal.seller.call{value: amount}("");
        require(ok, "transfer failed");

        emit DealReleased(_dealId, deal.seller, amount);
    }

    /**
     * @notice Refund back to buyer. Only buyer can call (no dispute resolution, KISS).
     */
    function refund(uint256 _dealId) external {
        Deal storage deal = deals[_dealId];
        require(deal.buyer == msg.sender, "not buyer");
        require(deal.state == State.Funded, "not funded");

        deal.state = State.Refunded;
        uint256 amount = deal.amount;

        (bool ok, ) = deal.buyer.call{value: amount}("");
        require(ok, "transfer failed");

        emit DealRefunded(_dealId, deal.buyer, amount);
    }

    /**
     * @notice Get the number of deals created.
     */
    function totalDeals() external view returns (uint256) {
        return nextDealId;
    }
}
