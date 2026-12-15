// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {Test} from "forge-std/Test.sol";
import {EduToken} from "../contracts/EduToken.sol";

contract EduTokenTest is Test {
    EduToken public token;

    address public owner = address(this);
    address public user = address(0x1234);

    function setUp() public {
        token = new EduToken();
    }

    function testTokenNameAndSymbol() public view {
        assertEq(token.name(), "EduToken");
        assertEq(token.symbol(), "EDU");
    }

    function testInitialSupply() public view {
        assertEq(token.totalSupply(), 1_000_000 ether);
        assertEq(token.balanceOf(owner), 1_000_000 ether);
    }

    function testOwnerCanMintTokens() public {
        token.mint(user, 100 ether);

        assertEq(token.balanceOf(user), 100 ether);
    }

    function testNonOwnerCannotMintTokens() public {
        vm.prank(user);
        vm.expectRevert();
        token.mint(user, 100 ether);
    }

    function testTokenTransfer() public {
        token.transfer(user, 50 ether);

        assertEq(token.balanceOf(user), 50 ether);
        assertEq(token.balanceOf(owner), 999_950 ether);
    }
}
