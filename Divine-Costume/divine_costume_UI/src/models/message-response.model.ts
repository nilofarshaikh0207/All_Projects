export interface MessageResponse<T> {
    status: string;
    message: string;
    data: T;
}
