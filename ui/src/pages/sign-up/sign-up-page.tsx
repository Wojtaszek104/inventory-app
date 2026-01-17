import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useNavigate } from "react-router-dom";
import { handleFormValidationError } from "@/utils/handle-form-validation-error";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { LoaderCircleIcon } from "lucide-react";
import { z } from "zod";
import { useMutation } from "@tanstack/react-query";
import { postRequest } from "@/sync/request";
import { useLogin } from "@/hooks/use-login";
import { useSession } from "@/hooks/use-session";
import { useToast } from "@/components/ui/use-toast";

const signUpSchema = z.object({
  email: z.string().email("Podano nieprawidłowy adres email."),
  password: z.string().min(8, "Hasło musi zawierać co najmniej 8 znaków."),
  role: z.enum(["client", "librarian"]),
});

export const SignUpPage = () => {
  const session = useSession();
  const toast = useToast();

  const {
    handleSubmit,
    register,
    formState: { errors },
    setError,
    watch,
  } = useForm<{
    email: string;
    password: string;
    role: "client" | "librarian";
  }>({
    resolver: zodResolver(signUpSchema),
    defaultValues: {
      role: "client",
    },
  });

  const navigate = useNavigate();

  const login = useLogin();

  const signUpMutation = useMutation({
    mutationFn: (data: { email: string; password: string; role: string }) => {
      return postRequest("/api/auth/sign-up", data);
    },
    async onSuccess(data) {
      try {
        await login(data);
        toast.toast({
          description: "Użytkownik został zarejestrowany.",
          variant: "default",
        });
        navigate("/catalog");
      } catch (error) {
        navigate("/sign-in");
      }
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
    signUpMutation.mutate(data, {
      onError(error, _, __) {
        handleFormValidationError({ error }, { setError });
      },
    });
  });

  if (session.session?.user) {
    navigate("/catalog");
  }

  const role = watch("role");

  return (
    <div className="p-4 flex flex-col">
      <div className="flex">
        <form onSubmit={onSubmit}>
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <label htmlFor="name">Email</label>
              <Input type="text" id="name" {...register("email")} />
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
            {role === "librarian" && (
              <>
                <div className="flex flex-col gap-2">
                  <label htmlFor="pass">Hasło biblioteki</label>
                  <Input type="password" id="pass" />
                </div>
              </>
            )}
            <div className="flex flex-col gap-2">
              <label>Rola</label>
              <div className="flex items-center gap-2">
                <label className="flex items-center gap-1">
                  <input
                    type="radio"
                    value="client"
                    {...register("role")}
                    defaultChecked
                  />
                  Klient
                </label>
                <label className="flex items-center gap-1">
                  <input type="radio" value="librarian" {...register("role")} />
                  Bibliotekarz
                </label>
              </div>
            </div>
            <Button type="submit" disabled={signUpMutation.isPending}>
              {signUpMutation.isPending ? (
                <LoaderCircleIcon className="mr-2 h-4 w-4 animate-spin" />
              ) : null}
              Zarejestruj się
            </Button>
            {errors.root && (
              <span className="text-red-500">{errors.root.message}</span>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};
