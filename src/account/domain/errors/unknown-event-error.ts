import { CorruptedStream } from "../../../shared/domain/errors/corrupted-stream";

export class UnknownEventError extends CorruptedStream {
    constructor(streamId: string, eventType: string) {
        super(`Account cannot apply event type ${eventType}`, streamId)
    }
}
