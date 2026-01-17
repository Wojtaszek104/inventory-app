import { Request, Response, NextFunction } from "express";

export const requireLogin = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  if (!res.locals?.user) {
    return res.status(401).json({
      message: "Nie jesteś zalogowany",
    });
  }
  next();
};

export const requireLibrarian = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  if (!res.locals?.user) {
    return res.status(401).json({
      message: "Nie jesteś zalogowany",
    });
  }

  const userRole = res.locals.user?.user_metadata?.role;

  if (userRole !== "librarian") {
    return res
      .status(403)
      .json({ message: "Brak uprawnień. Nie jesteś bibliotekarzem." });
  }

  next();
};
