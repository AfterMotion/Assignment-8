import bcrypt from "bcryptjs";
import request from "supertest";
import { beforeEach, describe, expect, it, vi } from "vitest";

const { mockPrisma } = vi.hoisted(() => {
  const prismaMock = {
    user: {
      findUnique: vi.fn(),
      create: vi.fn(),
    },
    userProfile: {
      create: vi.fn(),
      findUnique: vi.fn(),
      update: vi.fn(),
    },
    foundItemCategory: {
      findFirst: vi.fn(),
      findUnique: vi.fn(),
      create: vi.fn(),
    },
    foundItem: {
      create: vi.fn(),
      findUnique: vi.fn(),
      findMany: vi.fn(),
      count: vi.fn(),
    },
    claim: {
      create: vi.fn(),
      findMany: vi.fn(),
      findUnique: vi.fn(),
      update: vi.fn(),
    },
    $transaction: vi.fn(),
    $connect: vi.fn(),
    $disconnect: vi.fn(),
  };

  prismaMock.$transaction.mockImplementation(async (arg: unknown) => {
    if (typeof arg === "function") {
      return (arg as (tx: typeof prismaMock) => Promise<unknown>)(prismaMock);
    }
    if (Array.isArray(arg)) {
      return Promise.all(arg);
    }
    return arg;
  });

  return { mockPrisma: prismaMock };
});

vi.mock("../src/lib/prisma", () => ({
  prisma: mockPrisma,
}));

import app from "../src/app";
import { signAccessToken } from "../src/utils/jwt";

const sampleUserId = "b9964127-2924-42bb-9970-60f93c016b00";
const sampleCategoryId = "9deaf54e-3f4f-4b50-9902-6c272f73db4a";
const sampleFoundItemId = "7b3ad54e-3f4f-4b50-9902-6c272f73db4b";
const sampleClaimId = "a8c74a93-c76f-4f63-aa54-7dbcf584e437";
const sampleProfileId = "c1982e1a-4f01-4b6b-a313-54f78cbb8e55";

const safeUser = {
  id: sampleUserId,
  name: "John Doe",
  email: "john@example.com",
  createdAt: new Date("2024-03-23T12:00:00Z"),
  updatedAt: new Date("2024-03-23T12:00:00Z"),
};

const validToken = signAccessToken({
  id: sampleUserId,
  email: "john@example.com",
});

describe("Lost and Found System API", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockPrisma.$transaction.mockImplementation(async (arg: unknown) => {
      if (typeof arg === "function") {
        return (arg as (tx: typeof mockPrisma) => Promise<unknown>)(mockPrisma);
      }
      if (Array.isArray(arg)) {
        return Promise.all(arg);
      }
      return arg;
    });
    mockPrisma.user.findUnique.mockResolvedValue({
      id: sampleUserId,
      email: "john@example.com",
    });
  });

  describe("Health and 404 routes", () => {
    it("returns API health on GET /", async () => {
      const res = await request(app).get("/");
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.statusCode).toBe(200);
    });

    it("returns 404 JSON on unknown route", async () => {
      const res = await request(app).get("/api/non-existent");
      expect(res.status).toBe(404);
      expect(res.body.success).toBe(false);
      expect(res.body.errorDetails.path).toBe("/api/non-existent");
    });
  });

  describe("POST /api/register", () => {
    it("registers a user and profile transactionally without exposing password", async () => {
      mockPrisma.user.findUnique.mockResolvedValueOnce(null);
      mockPrisma.user.create.mockResolvedValueOnce(safeUser);
      mockPrisma.userProfile.create.mockResolvedValueOnce({
        id: sampleProfileId,
        userId: sampleUserId,
        bio: "Passionate about helping people find their lost items.",
        age: 30,
        createdAt: new Date("2024-03-23T12:00:00Z"),
        updatedAt: new Date("2024-03-23T12:00:00Z"),
      });

      const res = await request(app)
        .post("/api/register")
        .send({
          name: "John Doe",
          email: "john@example.com",
          password: "password",
          profile: {
            bio: "Passionate about helping people find their lost items.",
            age: 30,
          },
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.statusCode).toBe(201);
      expect(res.body.message).toBe("User registered successfully");
      expect(res.body.data.password).toBeUndefined();
      expect(res.body.data.profile.age).toBe(30);
    });

    it("formats Zod validation errors according to specification", async () => {
      const res = await request(app).post("/api/register").send({
        name: "",
        email: "not-an-email",
        password: "password",
        profile: {
          bio: "Bio",
          age: 30,
        },
      });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.errorDetails.issues).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            field: "name",
            message: "Name field is required.",
          }),
          expect.objectContaining({
            field: "email",
            message: "Email must be a valid email address.",
          }),
        ])
      );
    });

    it("returns 409 when email already exists", async () => {
      mockPrisma.user.findUnique.mockResolvedValueOnce({ id: sampleUserId });

      const res = await request(app)
        .post("/api/register")
        .send({
          name: "John Doe",
          email: "john@example.com",
          password: "password",
          profile: {
            bio: "Bio text",
            age: 30,
          },
        });

      expect(res.status).toBe(409);
      expect(res.body.success).toBe(false);
    });
  });

  describe("POST /api/login", () => {
    it("logs in user and returns JWT token", async () => {
      const hashedPassword = await bcrypt.hash("password", 4);
      mockPrisma.user.findUnique.mockResolvedValueOnce({
        ...safeUser,
        password: hashedPassword,
      });

      const res = await request(app).post("/api/login").send({
        email: "john@example.com",
        password: "password",
      });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.statusCode).toBe(200);
      expect(res.body.message).toBe("User logged in successfully");
      expect(res.body.data.token).toEqual(expect.any(String));
      expect(res.body.data.password).toBeUndefined();
    });

    it("returns 401 on wrong password", async () => {
      const hashedPassword = await bcrypt.hash("password", 4);
      mockPrisma.user.findUnique.mockResolvedValueOnce({
        ...safeUser,
        password: hashedPassword,
      });

      const res = await request(app).post("/api/login").send({
        email: "john@example.com",
        password: "wrong-password",
      });

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    });
  });

  describe("POST /api/found-item-categories", () => {
    it("rejects unauthenticated requests with 401", async () => {
      const res = await request(app)
        .post("/api/found-item-categories")
        .send({ name: "Electronics" });

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toBe("Unauthorized Access");
    });

    it("creates category with raw JWT in Authorization header", async () => {
      mockPrisma.foundItemCategory.findFirst.mockResolvedValueOnce(null);
      mockPrisma.foundItemCategory.create.mockResolvedValueOnce({
        id: sampleCategoryId,
        name: "Electronics",
        createdAt: new Date("2024-03-26T12:00:00Z"),
        updatedAt: new Date("2024-03-26T12:00:00Z"),
      });

      const res = await request(app)
        .post("/api/found-item-categories")
        .set("Authorization", validToken)
        .send({ name: "Electronics" });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.message).toBe("Found item category created successfully");
      expect(res.body.data.name).toBe("Electronics");
    });

    it("accepts Bearer prefix in Authorization header", async () => {
      mockPrisma.foundItemCategory.findFirst.mockResolvedValueOnce(null);
      mockPrisma.foundItemCategory.create.mockResolvedValueOnce({
        id: sampleCategoryId,
        name: "Documents",
        createdAt: new Date("2024-03-26T12:00:00Z"),
        updatedAt: new Date("2024-03-26T12:00:00Z"),
      });

      const res = await request(app)
        .post("/api/found-item-categories")
        .set("Authorization", `Bearer ${validToken}`)
        .send({ name: "Documents" });

      expect(res.status).toBe(201);
      expect(res.body.data.name).toBe("Documents");
    });
  });

  describe("POST /api/found-items and GET /api/found-items", () => {
    it("reports a found item for authenticated user", async () => {
      mockPrisma.foundItemCategory.findUnique.mockResolvedValueOnce({
        id: sampleCategoryId,
      });
      mockPrisma.foundItem.create.mockResolvedValueOnce({
        id: sampleFoundItemId,
        userId: sampleUserId,
        user: safeUser,
        categoryId: sampleCategoryId,
        category: {
          id: sampleCategoryId,
          name: "Electronics",
          createdAt: new Date("2024-03-26T12:00:00Z"),
          updatedAt: new Date("2024-03-26T12:00:00Z"),
        },
        foundItemName: "iPhone 12 Pro",
        description: "Lost iPhone 12 Pro, black case",
        location: "Rampura, Banssree",
        createdAt: new Date("2024-03-23T12:00:00Z"),
        updatedAt: new Date("2024-03-23T12:00:00Z"),
      });

      const res = await request(app)
        .post("/api/found-items")
        .set("Authorization", validToken)
        .send({
          categoryId: sampleCategoryId,
          foundItemName: "iPhone 12 Pro",
          description: "Lost iPhone 12 Pro, black case",
          location: "Rampura, Banssree",
        });

      expect(res.status).toBe(201);
      expect(res.body.message).toBe("Found item reported successfully");
      expect(res.body.data.user.password).toBeUndefined();
      expect(res.body.data.category.name).toBe("Electronics");
    });

    it("retrieves paginated and filtered found items with sortBy mapping", async () => {
      mockPrisma.foundItem.findMany.mockResolvedValueOnce([
        {
          id: sampleFoundItemId,
          foundItemName: "iPhone 12 Pro",
          description: "Lost iPhone 12 Pro, black case",
          location: "Rampura, Banssree",
          createdAt: new Date("2024-03-23T12:00:00Z"),
          updatedAt: new Date("2024-03-23T12:00:00Z"),
          user: safeUser,
          category: {
            id: sampleCategoryId,
            name: "Electronics",
            createdAt: new Date("2024-03-26T12:00:00Z"),
            updatedAt: new Date("2024-03-26T12:00:00Z"),
          },
        },
      ]);
      mockPrisma.foundItem.count.mockResolvedValueOnce(1);

      const res = await request(app).get(
        "/api/found-items?searchTerm=iphone&page=2&limit=5&sortBy=category&sortOrder=asc&foundItemName=iPhone 12 Pro"
      );

      expect(res.status).toBe(200);
      expect(res.body.message).toBe("Found items retrieved successfully");
      expect(res.body.meta).toEqual({ total: 1, page: 2, limit: 5 });
      expect(res.body.data).toHaveLength(1);
      expect(mockPrisma.foundItem.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          skip: 5,
          take: 5,
          orderBy: { category: { name: "asc" } },
        })
      );
    });

    it("maps sortBy=foundDate to createdAt ordering", async () => {
      mockPrisma.foundItem.findMany.mockResolvedValueOnce([]);
      mockPrisma.foundItem.count.mockResolvedValueOnce(0);

      const res = await request(app).get(
        "/api/found-items?sortBy=foundDate&sortOrder=asc"
      );

      expect(res.status).toBe(200);
      expect(mockPrisma.foundItem.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          orderBy: { createdAt: "asc" },
        })
      );
    });
  });

  describe("Claims endpoints", () => {
    it("creates a claim via POST /api/claims", async () => {
      mockPrisma.foundItem.findUnique.mockResolvedValueOnce({
        id: sampleFoundItemId,
      });
      mockPrisma.claim.create.mockResolvedValueOnce({
        id: sampleClaimId,
        userId: sampleUserId,
        foundItemId: sampleFoundItemId,
        distinguishingFeatures: "Small scratch on the back cover.",
        lostDate: new Date("2024-03-25T10:00:00Z"),
        status: "PENDING",
        createdAt: new Date("2024-03-26T12:05:00Z"),
        updatedAt: new Date("2024-03-26T12:05:00Z"),
      });

      const res = await request(app)
        .post("/api/claims")
        .set("Authorization", validToken)
        .send({
          foundItemId: sampleFoundItemId,
          distinguishingFeatures: "Small scratch on the back cover.",
          lostDate: "2024-03-25T10:00:00Z",
        });

      expect(res.status).toBe(201);
      expect(res.body.message).toBe("Claim created successfully");
      expect(res.body.data.status).toBe("PENDING");
    });

    it("retrieves claims via GET /api/claims", async () => {
      mockPrisma.claim.findMany.mockResolvedValueOnce([
        {
          id: sampleClaimId,
          userId: sampleUserId,
          foundItemId: sampleFoundItemId,
          distinguishingFeatures: "Small scratch on the back cover.",
          lostDate: new Date("2024-03-25T10:00:00Z"),
          status: "PENDING",
          createdAt: new Date("2024-03-26T12:05:00Z"),
          updatedAt: new Date("2024-03-26T12:05:00Z"),
          foundItem: {
            id: sampleFoundItemId,
            userId: sampleUserId,
            categoryId: sampleCategoryId,
            foundItemName: "iPhone 12 Pro",
            description: "Found iPhone 12 Pro in a black case.",
            location: "123 Main Street",
            createdAt: new Date("2024-03-25T08:00:00Z"),
            updatedAt: new Date("2024-03-25T08:00:00Z"),
            user: safeUser,
            category: {
              id: sampleCategoryId,
              name: "Electronics",
              createdAt: new Date("2024-03-24T09:00:00Z"),
              updatedAt: new Date("2024-03-24T09:00:00Z"),
            },
          },
        },
      ]);

      const res = await request(app)
        .get("/api/claims")
        .set("Authorization", validToken);

      expect(res.status).toBe(200);
      expect(res.body.message).toBe("Claims retrieved successfully");
      expect(res.body.data[0].foundItem.user.email).toBe("john@example.com");
    });

    it("updates claim status via PUT /api/claims/:claimId", async () => {
      mockPrisma.claim.findUnique.mockResolvedValueOnce({ id: sampleClaimId });
      mockPrisma.claim.update.mockResolvedValueOnce({
        id: sampleClaimId,
        userId: sampleUserId,
        foundItemId: sampleFoundItemId,
        distinguishingFeatures: "Small scratch on the back cover.",
        lostDate: new Date("2024-03-25T10:00:00Z"),
        status: "APPROVED",
        createdAt: new Date("2024-03-26T12:05:00Z"),
        updatedAt: new Date("2024-03-26T12:10:00Z"),
      });

      const res = await request(app)
        .put(`/api/claims/${sampleClaimId}`)
        .set("Authorization", validToken)
        .send({ status: "APPROVED" });

      expect(res.status).toBe(200);
      expect(res.body.message).toBe("Claim updated successfully");
      expect(res.body.data.status).toBe("APPROVED");
    });

    it("rejects invalid claim status on PUT /api/claims/:claimId", async () => {
      const res = await request(app)
        .put(`/api/claims/${sampleClaimId}`)
        .set("Authorization", validToken)
        .send({ status: "UNKNOWN" });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });
  });

  describe("Profile endpoints", () => {
    it("retrieves authenticated user profile via GET /api/my-profile", async () => {
      mockPrisma.userProfile.findUnique.mockResolvedValueOnce({
        id: sampleProfileId,
        userId: sampleUserId,
        bio: "Passionate about helping people find their lost items.",
        age: 30,
        createdAt: new Date("2024-03-23T12:00:00Z"),
        updatedAt: new Date("2024-03-23T12:05:00Z"),
        user: safeUser,
      });

      const res = await request(app)
        .get("/api/my-profile")
        .set("Authorization", validToken);

      expect(res.status).toBe(200);
      expect(res.body.message).toBe("Profile retrieved successfully");
      expect(res.body.data.user.password).toBeUndefined();
      expect(res.body.data.bio).toContain("helping people");
    });

    it("updates authenticated user profile via PUT /api/my-profile", async () => {
      mockPrisma.userProfile.findUnique.mockResolvedValueOnce({
        id: sampleProfileId,
      });
      mockPrisma.userProfile.update.mockResolvedValueOnce({
        id: sampleProfileId,
        userId: sampleUserId,
        bio: "Updated bio text",
        age: 35,
        createdAt: new Date("2024-03-23T12:00:00Z"),
        updatedAt: new Date("2024-03-24T10:00:00Z"),
        user: safeUser,
      });

      const res = await request(app)
        .put("/api/my-profile")
        .set("Authorization", validToken)
        .send({ bio: "Updated bio text", age: 35 });

      expect(res.status).toBe(200);
      expect(res.body.message).toBe("User profile updated successfully");
      expect(res.body.data.bio).toBe("Updated bio text");
      expect(res.body.data.age).toBe(35);
    });

    it("rejects empty profile update payload", async () => {
      const res = await request(app)
        .put("/api/my-profile")
        .set("Authorization", validToken)
        .send({});

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });
  });
});
