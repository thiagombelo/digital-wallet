import { CorruptedStream } from "../../../shared/domain/errors/corrupted-stream";

export class FirstEventNotAccountCreatedError extends CorruptedStream {
    constructor(streamId: string, eventType: string) {
        super(`Stream ${streamId} first event was ${eventType}, expected AccountCreated`, streamId);
    }
}