import { NextResponse } from "next/server";
import { AppError, getErrorResponse } from "@/lib/utils/app-error";

export const ok = (data: unknown, message?: string, status = 200) =>
  NextResponse.json(
    {
      ...(message ? { message } : {}),
      data,
    },
    { status },
  );

export const errorResponse = (error: unknown) => {
  const response = getErrorResponse(error);
  return NextResponse.json(
    {
      message: response.message,
    },
    { status: response.statusCode },
  );
};

export const parseJson = async <T>(request: Request): Promise<T> => {
  try {
    return (await request.json()) as T;
  } catch {
    throw new AppError("Invalid JSON body");
  }
};
