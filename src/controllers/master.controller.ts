import { NextFunction, Request, Response } from "express";
// ... imports
import {
  createDistrictService,
  createProvinceService,
  deleteDistrictService,
  deleteProvinceService,
  fetchDistrictByIdService,
  fetchDistrictsService,
  fetchProvinceByIdService,
  fetchProvincesService,
  updateDistrictService,
  updateProvinceService,
} from "../services/master.service.js";

// --- Province Controllers ---

export const getProvincesController = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;
    const q = req.query.q as string;

    const result = await fetchProvincesService(page, limit, q);
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
};

export const getProvinceController = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = Number(req.params.id);
    const result = await fetchProvinceByIdService(id);
    if (!result) return res.status(404).json({ message: "Province not found" });
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
};

export const createProvinceController = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await createProvinceService(req.body);
    res.status(201).json(result);
  } catch (error) {
    next(error);
  }
};

export const updateProvinceController = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = Number(req.params.id);
    const result = await updateProvinceService(id, req.body);
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
};

export const deleteProvinceController = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = Number(req.params.id);
    await deleteProvinceService(id);
    res.status(200).json({ message: "Province deleted successfully" });
  } catch (error) {
    next(error);
  }
};

// --- District Controllers ---

export const getDistrictsController = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 20;
    const q = req.query.q as string;
    const provinceId = req.query.provinceId ? Number(req.query.provinceId) : undefined;

    const result = await fetchDistrictsService(page, limit, q, provinceId);
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
};

export const getDistrictController = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = Number(req.params.id);
    const result = await fetchDistrictByIdService(id);
    if (!result) return res.status(404).json({ message: "District not found" });
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
};

export const createDistrictController = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await createDistrictService(req.body);
    res.status(201).json(result);
  } catch (error) {
    next(error);
  }
};

export const updateDistrictController = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = Number(req.params.id);
    const result = await updateDistrictService(id, req.body);
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
};

export const deleteDistrictController = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = Number(req.params.id);
    await deleteDistrictService(id);
    res.status(200).json({ message: "District deleted successfully" });
  } catch (error) {
    next(error);
  }
};
