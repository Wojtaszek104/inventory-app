import { LoaderCircle } from "lucide-react";
import Json from "./json";

type ReactQueryResponse<T> = {
  isError?: boolean;
  isLoading?: boolean;
  data: T;
  error?: Error | null;
};

const Fetch = <
  Queries extends {
    [Query in keyof Queries]: ReactQueryResponse<Queries[Query]["data"]>;
  }
>({
  queries,
  renderData = (data) => <Json data={data} />,
}: {
  queries: Queries;
  renderData: (data: {
    [Query in keyof Queries]: NonNullable<Queries[Query]["data"]>;
  }) => React.ReactNode;
}) => {
  let errors: string[] = [],
    isError = false,
    isLoading = false;

  const data = {} as {
    [Query in keyof Queries]: NonNullable<Queries[Query]["data"]>;
  };

  for (const query in queries) {
    if (queries[query].isError) {
      isError = true;
      errors.push(queries[query].error?.message || "");
    } else if (queries[query].isLoading) {
      isLoading = true;
    }
    data[query] = queries[query].data as NonNullable<
      Queries[typeof query]["data"]
    >;
  }

  if (isError) {
    return <div>Error: {errors.join(",")}</div>;
  } else if (isLoading) {
    return (
      <LoaderCircle className="animate-spin w-8 h-8 absolute top-[calc(50%_-_1rem)] left-[calc(50%_-_1rem)]" />
    );
  } else if (Object.values(data).every((d) => d)) {
    return renderData(data);
  }
};

export default Fetch;
