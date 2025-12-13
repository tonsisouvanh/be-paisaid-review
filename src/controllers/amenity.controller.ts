import { NextFunction, Request, Response } from "express";
import { AmenityQuerySchema } from "../schemas/amenity.schema.js";
import { createAmenity, deleteAmenity, fetchAllAmenities, getAmenityById, updateAmenity, AmenityQuery } from "../services/amenity.service.js";

export const getAmenities = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const query = AmenityQuerySchema.parse(req.query) as AmenityQuery;
    const result = await fetchAllAmenities(query);
    res.json(result);
  } catch (error) {
    next(error);
  }
};

export const getAmenity = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = parseInt(req.params.id);
    const amenity = await getAmenityById(id);
    if (!amenity) {
      return res.status(404).json({ message: "Amenity not found" });
    }
    res.json(amenity);
  } catch (error) {
    next(error);
  }
};

export const create = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const amenity = await createAmenity(req.body);
    res.status(201).json(amenity);
  } catch (error) {
    next(error);
  }
};

export const update = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = parseInt(req.params.id);
    const amenity = await updateAmenity(id, req.body);
    res.json(amenity);
  } catch (error) {
    next(error);
  }
};

export const remove = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = parseInt(req.params.id);
    await deleteAmenity(id);
    res.json({ message: "Amenity deleted successfully" });
  } catch (error) {
    next(error);
  }
};
