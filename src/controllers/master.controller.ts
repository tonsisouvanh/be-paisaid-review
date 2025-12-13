import { NextFunction, Request, Response } from "express";
import { createProvince, deleteProvince, fetchDistricts, fetchProvinces, updateProvince } from "../services/master.service.js";

// --- Province Controllers ---

export const getProvinces = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;
    const q = req.query.q as string;

    const result = await fetchProvinces(page, limit, q);
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
};

export const create = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await createProvince(req.body);
    res.status(201).json(result);
  } catch (error) {
    next(error);
  }
};

export const update = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = Number(req.params.id);
    const result = await updateProvince(id, req.body);
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
};

export const remove = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = Number(req.params.id);
    await deleteProvince(id);
    res.status(200).json({ message: "Province deleted successfully" });
  } catch (error) {
    next(error);
  }
};

// --- District Controllers ---

export const getDistricts = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 20;
    const q = req.query.q as string;
    const provinceId = req.query.provinceId ? Number(req.query.provinceId) : undefined;

    const result = await fetchDistricts(page, limit, q, provinceId);
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
};
