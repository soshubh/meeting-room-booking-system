import { Request, Response } from "express";
import { getRoomAvailability } from "../services/room.service";

export const getAvailability = async (req: Request, res: Response) => {
  try {
    const { start, end } = req.query;

    if (!start || !end) {
      return res.status(400).json({
        message: "start and end time are required",
      });
    }

    const data = await getRoomAvailability(
      start as string,
      end as string
    );

    return res.json(data);
  } catch (error: any) {
    return res.status(500).json({
      message: error.message,
    });
  }
};