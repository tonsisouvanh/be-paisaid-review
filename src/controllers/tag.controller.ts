import { NextFunction, Request, Response } from "express";
import { TagQuerySchema } from "../schemas/tag.schema.js";
import { createTagService, deleteTagService, fetchAllTagsService, getTagByIdService, TagQueryInterface, updateTagService } from "../services/tag.service.js";

export const getTagsController = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const query = TagQuerySchema.parse(req.query) as TagQueryInterface;
    const result = await fetchAllTagsService(query);
    res.json(result);
  } catch (error) {
    next(error);
  }
};

export const getTagController = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = parseInt(req.params.id);
    const result = await getTagByIdService(id);
    if (!result) {
      return res.status(404).json({ message: "Tag not found" });
    }
    res.json(result);
  } catch (error) {
    next(error);
  }
};

export const createTagController = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await createTagService(req.body);
    res.status(201).json(result);
  } catch (error) {
    next(error);
  }
};

export const updateTagController = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = parseInt(req.params.id);
    const result = await updateTagService(id, req.body);
    res.json(result);
  } catch (error) {
    next(error);
  }
};

export const deleteTagController = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = parseInt(req.params.id);
    await deleteTagService(id);
    res.json({ message: "Tag deleted successfully" });
  } catch (error) {
    next(error);
  }
};
