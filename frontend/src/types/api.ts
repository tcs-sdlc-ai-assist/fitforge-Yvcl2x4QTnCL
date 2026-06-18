export interface ApiError {
  message: string;
  status: number;
  detail?: string;
}

export interface ValidationError {
  detail: {
    loc: string[];
    msg: string;
    type: string;
  }[];
}
