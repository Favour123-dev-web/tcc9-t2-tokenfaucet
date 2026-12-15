// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {Test} from "forge-std/Test.sol";
import {EduToken} from "../contracts/EduToken.sol";
import {TokenFaucet} from "../contracts/TokenFaucet.sol";

contract TokenFaucetTest is Test {
    EduToken public token;
    TokenFaucet public faucet;

    address public user = address(0x1234);
    address public anotherUser = address(0x5678);

    uint256 public constant DRIP_AMOUNT = 10 ether;
    uint256 public constant COOLDOWN = 1 days;

    function setUp() public {
        vm.warp(2 days);
        token = new EduToken();

        faucet = new TokenFaucet(
            address(token),
            DRIP_AMOUNT,
            COOLDOWN
        );

        token.approve(address(faucet), 1000 ether);
        faucet.fundFaucet(1000 ether);
    }

    function testFaucetFunding() public view {
        assertEq(faucet.faucetBalance(), 1000 ether);
    }

    function testUserCanClaim10EDU() public {
        vm.prank(user);
        faucet.claim();

        assertEq(token.balanceOf(user), DRIP_AMOUNT);
        assertEq(faucet.faucetBalance(), 990 ether);
    }

    function testUserCannotClaimTwiceDuringCooldown() public {
        vm.prank(user);
        faucet.claim();

        vm.prank(user);
        vm.expectRevert("Cooldown active");
        faucet.claim();
    }

    function testUserCanClaimAgainAfter24Hours() public {
        vm.prank(user);
        faucet.claim();

        vm.warp(block.timestamp + COOLDOWN);

        vm.prank(user);
        faucet.claim();

        assertEq(token.balanceOf(user), 20 ether);
    }

    function testDifferentUsersCanClaim() public {
        vm.prank(user);
        faucet.claim();

        vm.prank(anotherUser);
        faucet.claim();

        assertEq(token.balanceOf(user), 10 ether);
        assertEq(token.balanceOf(anotherUser), 10 ether);
    }

    function testCannotClaimWhenFaucetIsEmpty() public {
        faucet.withdraw(faucet.faucetBalance());

        vm.prank(user);
        vm.expectRevert("Faucet empty");
        faucet.claim();
    }

    function testOnlyOwnerCanChangeDripAmount() public {
        faucet.setDripAmount(20 ether);

        assertEq(faucet.dripAmount(), 20 ether);

        vm.prank(user);
        vm.expectRevert();
        faucet.setDripAmount(30 ether);
    }

    function testOnlyOwnerCanChangeCooldown() public {
        faucet.setCooldown(2 days);

        assertEq(faucet.cooldown(), 2 days);

        vm.prank(user);
        vm.expectRevert();
        faucet.setCooldown(3 days);
    }

    function testCanClaimViewFunction() public {
        assertTrue(faucet.canClaim(user));

        vm.prank(user);
        faucet.claim();

        assertFalse(faucet.canClaim(user));
    }

    function testTimeUntilNextClaim() public {
        vm.prank(user);
        faucet.claim();

        assertEq(faucet.timeUntilNextClaim(user), COOLDOWN);

        vm.warp(block.timestamp + 1 hours);

        assertEq(
            faucet.timeUntilNextClaim(user),
            COOLDOWN - 1 hours
        );
    }
}
