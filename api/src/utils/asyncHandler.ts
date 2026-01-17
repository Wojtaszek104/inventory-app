import { RequestHandler, NextFunction } from "express";
import * as core from "express-serve-static-core";

// Generic parameters just copied from RequestHandler
export const asyncHandler =
  <
    P = core.ParamsDictionary,
    ResBody = any,
    ReqBody = any,
    ReqQuery = qs.ParsedQs,
    LocalsObj extends Record<string, any> = Record<string, any>
  >(
    fun: (
      ...args: Parameters<
        RequestHandler<P, ResBody, ReqBody, ReqQuery, LocalsObj>
      >
    ) => void
  ) =>
  (
    ...args: Parameters<
      RequestHandler<P, ResBody, ReqBody, ReqQuery, LocalsObj>
    >
  ) => {
    const next = args[args.length - 1];
    Promise.resolve(fun(...args)).catch(next as NextFunction);
  };
