import { CorruptedStream } from "../../../shared/domain/errors/corrupted-stream";

export class AccountCreatedRepeatedInStreamError extends CorruptedStream{

    readonly position: number;

    constructor(streamId: string, position: number){
        super(`AccountCreated repeated at ${position} position`, streamId);
        this.position = position;
    }
}
