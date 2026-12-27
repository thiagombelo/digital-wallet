import { CorruptedStream } from "../../../shared/domain/errors/corrupted-stream";

export class EmptyHistoryError extends CorruptedStream{
    constructor(streamId: string){
        super(`Empty events list in ${streamId} stream, the repository should return null instead`, streamId);
    }
}
