import { CorruptedStream } from "../../../shared/domain/errors/corrupted-stream";

export class AccountCreatedRepeatedInStreamError extends CorruptedStream{
    constructor(streamId: string, position: number){
        super(`AccountCreated repeated at ${position} position`, streamId)
    }
}
