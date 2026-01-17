import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useNavigate } from "react-router-dom";
import { handleFormValidationError } from "@/utils/handle-form-validation-error";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { LoaderCircleIcon } from "lucide-react";
import { z } from "zod";
import { useMutation } from "@tanstack/react-query";
import { postRequest } from "@/sync/request";
import { useLogin } from "@/hooks/use-login";
import { useSession } from "@/hooks/use-session";

const signInSchema = z.object({
  email: z.string().email("Podano nieprawidłowy adres email."),
  password: z.string(),
});

export const SignInPage = () => {
  const session = useSession();

  const {
    handleSubmit,
    register,
    formState: { errors },
    setError,
  } = useForm<{
    email: string;
    password: string;
  }>({
    resolver: zodResolver(signInSchema),
  });

  const navigate = useNavigate();

  const login = useLogin();

  const signInMutation = useMutation({
    mutationFn: (data: { email: string; password: string }) => {
      return postRequest("/api/auth/sign-in", data);
    },
    async onSuccess(data) {
      await login(data);
      navigate("/catalog");
    },
    onError(error: any) {
      if (error.response?.data?.error) {
        setError("root", {
          message: error.response.data.error,
        });
      } else {
        handleFormValidationError({ error }, { setError });
      }
    },
  });

  const onSubmit = handleSubmit(async (data) => {
    signInMutation.mutate(data, {
      onError(error, _, __) {
        handleFormValidationError({ error }, { setError });
      },
    });
  });

  if (session.session?.user) {
    navigate("/catalog");
  }

  return (
    <div className="p-4 flex flex-col">
      <div className="flex">
        <form onSubmit={onSubmit}>
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <label htmlFor="name">Email</label>
              <Input id="name" {...register("email")} />
              {errors.email && (
                <span className="text-red-500">{errors.email?.message}</span>
              )}
            </div>
            <div className="flex flex-col gap-2">
              <label htmlFor="pass">Hasło</label>
              <Input type="password" id="pass" {...register("password")} />
              {errors.password && (
                <span className="text-red-500">{errors.password?.message}</span>
              )}
            </div>
            <Button type="submit" disabled={signInMutation.isPending}>
              {signInMutation.isPending ? (
                <LoaderCircleIcon className="mr-2 h-4 w-4 animate-spin" />
              ) : null}
              Zaloguj się
            </Button>
            {errors.root && (
              <span className="text-red-500">{errors.root.message}</span>
            )}
            <p className="text-sm">
              Nie masz jeszcze konta?{" "}
              <Link className="text-brand" to="/sign-up">
                Zarejestruj się
              </Link>
            </p>
          </div>
        </form>
      </div>
    </div>
  );
};
