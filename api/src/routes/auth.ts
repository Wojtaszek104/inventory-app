import { supabase } from "../app";
import express from "express";
import { createValidationErrors } from "../utils/zParse";

const router = express.Router();

router.post("/sign-up", async (req, res) => {
  const { email, password, role } = req.body;

  try {
    let user, session, error;
    if (role === "librarian") {
      const { data, error: createError } = await supabase.auth.admin.createUser(
        {
          email,
          password,
          user_metadata: { role: "librarian" },
          email_confirm: true,
        }
      );
      const { data: signInData, error: signInError } =
        await supabase.auth.signInWithPassword({
          email,
          password,
        });
      user = data.user;
      session = signInData.session;
      error = createError;
    } else {
      const { data, error: signUpError } = await supabase.auth.admin.createUser(
        {
          email,
          password,
          user_metadata: { role: "user" },
          email_confirm: true,
        }
      );
      const { data: signInData, error: signInError } =
        await supabase.auth.signInWithPassword({
          email,
          password,
        });
      user = data.user;
      session = signInData.session;
      error = signUpError;
    }

    console.log(error);

    if (error) {
      let errorMessage = "Wystąpił błąd podczas rejestracji.";
      if (error.message.includes("Invalid email")) {
        errorMessage = "Podano nieprawidłowy adres email.";
      } else if (
        error.message.includes("Password should be at least 6 characters")
      ) {
        errorMessage = "Hasło musi zawierać co najmniej 6 znaków.";
      } else if (error.message.includes("User already registered")) {
        errorMessage = "Konto dla podanego adresu email już istnieje.";
      }
      return res.status(400).json(
        createValidationErrors({
          path: "root",
          message: errorMessage,
        })
      );
    }
    return res.status(201).json({ jwt: session?.access_token, user });
  } catch (error) {
    if (error instanceof Error) {
      return res.status(500).json({ error: error.message });
    } else {
      return res.status(500).json({ error: "Nieznany błąd" });
    }
  }
});

router.post("/sign-in", async (req, res) => {
  const { email, password } = req.body;

  try {
    let user, session, error;
    const { data, error: signInError } = await supabase.auth.signInWithPassword(
      {
        email,
        password,
      }
    );
    user = data.user;
    session = data.session;
    error = signInError;

    if (error) {
      let errorMessage = "Wystąpił błąd podczas logowania.";
      if (error.message.includes("Invalid login credentials")) {
        errorMessage = "Podano nieprawidłowe dane.";
      }
      return res.status(400).json(
        createValidationErrors({
          path: "root",
          message: errorMessage,
        })
      );
    }

    res.locals.user = user;

    return res.status(200).json({ jwt: session?.access_token, user });
  } catch (error) {
    if (error instanceof Error) {
      return res.status(500).json({ error: error.message });
    } else {
      return res.status(500).json({ error: "Nieznany błąd" });
    }
  }
});

router.post("/sign-out", async (req, res) => {
  const token = req.headers.authorization?.split(" ")[1];

  if (!token) {
    return res.status(400).json({ error: "Token jest wymagany" });
  }

  try {
    const { error } = await supabase.auth.signOut();

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    res.locals.user = null;

    return res.status(204).end();
  } catch (error) {
    console.error("Error during sign-out:", error);
    if (error instanceof Error) {
      return res.status(500).json({ error: error.message });
    } else {
      return res.status(500).json({ error: "Nieznany błąd" });
    }
  }
});

export default router;
