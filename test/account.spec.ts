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
    it("Should create a valid deposit", () => {
        testAccount.deposit(2000);
        expect(testAccount.balance).toBe(2000);
        expect(testAccount.version).toBe(0);
        expect(testAccount.newEvents[0]).toBeInstanceOf(MoneyDeposited);
        expect(testAccount.newEvents[0]).toMatchObject({
            type: "MoneyDeposited",
            centsAmount: 2000,
        });
    });
    it.each([0, -5, NaN, 3.5])("should deny the deposit of %p", (amount) => {
        expect(() => testAccount.deposit(amount)).toThrow();
        expect(testAccount.newEvents.length).toBe(0);
        expect(testAccount.balance).toBe(0);
    });
});
