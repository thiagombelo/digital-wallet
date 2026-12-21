import { Account } from "../src/account/domain/account";
import { MoneyDeposited } from "../src/account/domain/events/money-deposited";

describe("Account", () => {
    let testAccount: Account;
    beforeEach(() => {testAccount = new Account("1")});
    it("Should create a new account with 0 balance", () => {
        expect(testAccount.balance).toBe(0);
    });
    it("Should add the value of 2 deposits to the balance", () => {
        const moneyTest1 = new MoneyDeposited(2000);
        const moneyTest2 = new MoneyDeposited(1500);
        testAccount.loadFromHistory([moneyTest1, moneyTest2]);
        expect(testAccount.balance).toBe(3500);
        expect(testAccount.version).toBe(2);
    });
});
