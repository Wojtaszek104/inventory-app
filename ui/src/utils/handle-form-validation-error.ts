import { isValidationErrors } from "@ionajda/inventory-api";
import { FieldValues, UseFormSetError } from "react-hook-form";
import { allowDebug } from "./allow-debug";
import { SafeParseSuccess, z, ZodSchema } from "zod";

export const handleFormValidationError = <
  U extends string,
  I extends ZodSchema,
  T extends FieldValues
>(
  onError: { error: unknown },
  useForm: {
    setError:
      | ((
          path: string,
          message: {
            message: string;
          }
        ) => void)
      | UseFormSetError<T>;
  },
  errorSchemas: Record<U, I> = {} as any
) => {
  if (allowDebug()) {
    console.group("handleFormValidationError");
  }

  let { error } = onError;
  const { setError } = useForm;

  const results: Record<
    U,
    SafeParseSuccess<z.infer<(typeof errorSchemas)[U]>>["data"]
  > = {} as any;

  console.log(error);

  if (!Array.isArray(error)) {
    if (allowDebug()) {
      console.log("error is not an array, returning");
    }
    return results;
  }

  const typedErrors = error as unknown[];

  if (isValidationErrors(typedErrors)) {
    typedErrors.map((typedError) => {
      if (errorSchemas) {
        Object.entries(errorSchemas).forEach(([key, schema]) => {
          const typedKey = key as U;
          const typedSchema = schema as (typeof errorSchemas)[U];
          const result = typedSchema.safeParse(typedError);
          if (result.success) {
            results[typedKey] = result.data;
          }
        });
      }
      setError(typedError.path as any, {
        message: typedError.message,
      });
    });
  } else {
    if (allowDebug()) {
      console.log("Something went wrong", typedErrors);
      console.log("error instanceof Error?", typedErrors instanceof Error);
    }
    setError("root", {
      message: "An unknown error occurred",
    });
  }

  if (allowDebug()) {
    console.groupEnd();
  }

  return results;
};
