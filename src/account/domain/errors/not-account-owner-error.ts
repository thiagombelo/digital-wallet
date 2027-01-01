import { BusinessRuleViolation } from "../../../shared/domain/errors/business-rule-violation";

export class NotAccountOwnerError extends BusinessRuleViolation {
    readonly #accountId: string;
    readonly #requesterId: string;

    constructor(accountId: string, requesterId: string) {
        super(`You are not allowed to operate in this account`);
        this.#accountId = accountId;
        this.#requesterId = requesterId;
    }

    get accountId(): string {
        return this.#accountId;
    }

    get requesterId(): string {
        return this.#requesterId
    }
}
