import { BusinessRuleViolation } from "../../../shared/domain/errors/business-rule-violation";

export class InsufficientBalanceError extends BusinessRuleViolation {
    constructor(operationAmount: number, balance: number) {
        super(`You have ${balance} cents in your account, this operation requires at least ${operationAmount} cents`);
    }
}
