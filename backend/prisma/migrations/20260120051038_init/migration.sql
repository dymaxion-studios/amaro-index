-- CreateTable
CREATE TABLE "Amaro" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "abv" REAL,
    "styleId" TEXT,
    "description" TEXT,
    "amarolistUrl" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Amaro_styleId_fkey" FOREIGN KEY ("styleId") REFERENCES "StyleCategory" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Manufacturer" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "website" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "Location" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "city" TEXT,
    "region" TEXT,
    "country" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "AmaroManufacturer" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "amaroId" TEXT NOT NULL,
    "manufacturerId" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "AmaroManufacturer_amaroId_fkey" FOREIGN KEY ("amaroId") REFERENCES "Amaro" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "AmaroManufacturer_manufacturerId_fkey" FOREIGN KEY ("manufacturerId") REFERENCES "Manufacturer" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "AmaroLocation" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "amaroId" TEXT NOT NULL,
    "locationId" TEXT NOT NULL,
    "isPrimary" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "AmaroLocation_amaroId_fkey" FOREIGN KEY ("amaroId") REFERENCES "Amaro" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "AmaroLocation_locationId_fkey" FOREIGN KEY ("locationId") REFERENCES "Location" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "FlavorProfile" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "amaroId" TEXT NOT NULL,
    "bitterness" REAL,
    "sweetness" REAL,
    "citrus" REAL,
    "darkFruit" REAL,
    "warmSpices" REAL,
    "mint" REAL,
    "menthol" REAL,
    "herbalGrassy" REAL,
    "woodResin" REAL,
    "floral" REAL,
    "vegetal" REAL,
    "nutty" REAL,
    "vanilla" REAL,
    "cocoa" REAL,
    "smokyRoasty" REAL,
    "body" TEXT,
    "balance" TEXT,
    "linger" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "FlavorProfile_amaroId_fkey" FOREIGN KEY ("amaroId") REFERENCES "Amaro" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "TastingNote" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "amaroId" TEXT NOT NULL,
    "reviewerId" TEXT,
    "color" TEXT,
    "nose" TEXT,
    "taste" TEXT,
    "aftertaste" TEXT,
    "opinion" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "TastingNote_amaroId_fkey" FOREIGN KEY ("amaroId") REFERENCES "Amaro" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "TastingNote_reviewerId_fkey" FOREIGN KEY ("reviewerId") REFERENCES "Reviewer" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Reviewer" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "source" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "StyleCategory" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "colorDescription" TEXT,
    "examples" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "FlavorDescriptor" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "StyleFlavorIntensity" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "styleCategoryId" TEXT NOT NULL,
    "flavorDescriptorId" TEXT NOT NULL,
    "intensity" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "StyleFlavorIntensity_styleCategoryId_fkey" FOREIGN KEY ("styleCategoryId") REFERENCES "StyleCategory" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "StyleFlavorIntensity_flavorDescriptorId_fkey" FOREIGN KEY ("flavorDescriptorId") REFERENCES "FlavorDescriptor" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "email" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "UserTastingHistory" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "amaroId" TEXT NOT NULL,
    "personalNotes" TEXT,
    "rating" INTEGER,
    "tastedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "UserTastingHistory_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "UserTastingHistory_amaroId_fkey" FOREIGN KEY ("amaroId") REFERENCES "Amaro" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "Amaro_name_key" ON "Amaro"("name");

-- CreateIndex
CREATE INDEX "Amaro_name_idx" ON "Amaro"("name");

-- CreateIndex
CREATE INDEX "Amaro_styleId_idx" ON "Amaro"("styleId");

-- CreateIndex
CREATE UNIQUE INDEX "Manufacturer_name_key" ON "Manufacturer"("name");

-- CreateIndex
CREATE INDEX "Manufacturer_name_idx" ON "Manufacturer"("name");

-- CreateIndex
CREATE INDEX "Location_country_idx" ON "Location"("country");

-- CreateIndex
CREATE UNIQUE INDEX "Location_city_region_country_key" ON "Location"("city", "region", "country");

-- CreateIndex
CREATE INDEX "AmaroManufacturer_amaroId_idx" ON "AmaroManufacturer"("amaroId");

-- CreateIndex
CREATE INDEX "AmaroManufacturer_manufacturerId_idx" ON "AmaroManufacturer"("manufacturerId");

-- CreateIndex
CREATE UNIQUE INDEX "AmaroManufacturer_amaroId_manufacturerId_key" ON "AmaroManufacturer"("amaroId", "manufacturerId");

-- CreateIndex
CREATE INDEX "AmaroLocation_amaroId_idx" ON "AmaroLocation"("amaroId");

-- CreateIndex
CREATE INDEX "AmaroLocation_locationId_idx" ON "AmaroLocation"("locationId");

-- CreateIndex
CREATE UNIQUE INDEX "AmaroLocation_amaroId_locationId_key" ON "AmaroLocation"("amaroId", "locationId");

-- CreateIndex
CREATE UNIQUE INDEX "FlavorProfile_amaroId_key" ON "FlavorProfile"("amaroId");

-- CreateIndex
CREATE INDEX "FlavorProfile_amaroId_idx" ON "FlavorProfile"("amaroId");

-- CreateIndex
CREATE INDEX "TastingNote_amaroId_idx" ON "TastingNote"("amaroId");

-- CreateIndex
CREATE INDEX "TastingNote_reviewerId_idx" ON "TastingNote"("reviewerId");

-- CreateIndex
CREATE UNIQUE INDEX "Reviewer_name_key" ON "Reviewer"("name");

-- CreateIndex
CREATE INDEX "Reviewer_name_idx" ON "Reviewer"("name");

-- CreateIndex
CREATE UNIQUE INDEX "StyleCategory_name_key" ON "StyleCategory"("name");

-- CreateIndex
CREATE INDEX "StyleCategory_name_idx" ON "StyleCategory"("name");

-- CreateIndex
CREATE UNIQUE INDEX "FlavorDescriptor_name_key" ON "FlavorDescriptor"("name");

-- CreateIndex
CREATE INDEX "FlavorDescriptor_name_idx" ON "FlavorDescriptor"("name");

-- CreateIndex
CREATE INDEX "StyleFlavorIntensity_styleCategoryId_idx" ON "StyleFlavorIntensity"("styleCategoryId");

-- CreateIndex
CREATE INDEX "StyleFlavorIntensity_flavorDescriptorId_idx" ON "StyleFlavorIntensity"("flavorDescriptorId");

-- CreateIndex
CREATE UNIQUE INDEX "StyleFlavorIntensity_styleCategoryId_flavorDescriptorId_key" ON "StyleFlavorIntensity"("styleCategoryId", "flavorDescriptorId");

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE INDEX "User_email_idx" ON "User"("email");

-- CreateIndex
CREATE INDEX "UserTastingHistory_userId_idx" ON "UserTastingHistory"("userId");

-- CreateIndex
CREATE INDEX "UserTastingHistory_amaroId_idx" ON "UserTastingHistory"("amaroId");

-- CreateIndex
CREATE UNIQUE INDEX "UserTastingHistory_userId_amaroId_key" ON "UserTastingHistory"("userId", "amaroId");
