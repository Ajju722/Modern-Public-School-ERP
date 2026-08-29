"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __generator = (this && this.__generator) || function (thisArg, body) {
    var _ = { label: 0, sent: function() { if (t[0] & 1) throw t[1]; return t[1]; }, trys: [], ops: [] }, f, y, t, g = Object.create((typeof Iterator === "function" ? Iterator : Object).prototype);
    return g.next = verb(0), g["throw"] = verb(1), g["return"] = verb(2), typeof Symbol === "function" && (g[Symbol.iterator] = function() { return this; }), g;
    function verb(n) { return function (v) { return step([n, v]); }; }
    function step(op) {
        if (f) throw new TypeError("Generator is already executing.");
        while (g && (g = 0, op[0] && (_ = 0)), _) try {
            if (f = 1, y && (t = op[0] & 2 ? y["return"] : op[0] ? y["throw"] || ((t = y["return"]) && t.call(y), 0) : y.next) && !(t = t.call(y, op[1])).done) return t;
            if (y = 0, t) op = [op[0] & 2, t.value];
            switch (op[0]) {
                case 0: case 1: t = op; break;
                case 4: _.label++; return { value: op[1], done: false };
                case 5: _.label++; y = op[1]; op = [0]; continue;
                case 7: op = _.ops.pop(); _.trys.pop(); continue;
                default:
                    if (!(t = _.trys, t = t.length > 0 && t[t.length - 1]) && (op[0] === 6 || op[0] === 2)) { _ = 0; continue; }
                    if (op[0] === 3 && (!t || (op[1] > t[0] && op[1] < t[3]))) { _.label = op[1]; break; }
                    if (op[0] === 6 && _.label < t[1]) { _.label = t[1]; t = op; break; }
                    if (t && _.label < t[2]) { _.label = t[2]; _.ops.push(op); break; }
                    if (t[2]) _.ops.pop();
                    _.trys.pop(); continue;
            }
            op = body.call(thisArg, _);
        } catch (e) { op = [6, e]; y = 0; } finally { f = t = 0; }
        if (op[0] & 5) throw op[1]; return { value: op[0] ? op[1] : void 0, done: true };
    }
};
Object.defineProperty(exports, "__esModule", { value: true });
var client_1 = require("@prisma/client");
var prisma = new client_1.PrismaClient();
var jose = require("jose");
function generateToken(id, role, schoolId) {
    return __awaiter(this, void 0, void 0, function () {
        var secret;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    secret = new TextEncoder().encode(process.env.JWT_SECRET || 'edusphere_super_secret_jwt_key_2026_modern_public_school');
                    return [4 /*yield*/, new jose.SignJWT({ id: id, role: role, schoolId: schoolId })
                            .setProtectedHeader({ alg: 'HS256' })
                            .sign(secret)];
                case 1: return [2 /*return*/, _a.sent()];
            }
        });
    });
}
function runTests() {
    return __awaiter(this, void 0, void 0, function () {
        var timestamp, schoolA, schoolB, adminA, adminB, mockFetch, tokenA, tokenB, resCatA, catA, resBookB, resultBookB;
        var _this = this;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    console.log('--- STARTING LIBRARY SECURITY & TENANT TESTS ---');
                    timestamp = Date.now();
                    return [4 /*yield*/, prisma.school.create({ data: { name: 'School A Lib', code: "SA-LIB-".concat(timestamp) } })];
                case 1:
                    schoolA = _a.sent();
                    return [4 /*yield*/, prisma.school.create({ data: { name: 'School B Lib', code: "SB-LIB-".concat(timestamp) } })];
                case 2:
                    schoolB = _a.sent();
                    return [4 /*yield*/, prisma.user.create({ data: { schoolId: schoolA.id, email: "adminA_".concat(timestamp, "@lib.com"), password: '123', name: 'Admin A', role: 'SUPER_ADMIN' } })];
                case 3:
                    adminA = _a.sent();
                    return [4 /*yield*/, prisma.user.create({ data: { schoolId: schoolB.id, email: "adminB_".concat(timestamp, "@lib.com"), password: '123', name: 'Admin B', role: 'SUPER_ADMIN' } })];
                case 4:
                    adminB = _a.sent();
                    mockFetch = function (path, method, token, body) { return __awaiter(_this, void 0, void 0, function () {
                        return __generator(this, function (_a) {
                            return [2 /*return*/, fetch("http://localhost:3000".concat(path), {
                                    method: method,
                                    headers: { cookie: "edusphere_token=".concat(token), 'Content-Type': 'application/json' },
                                    body: body ? JSON.stringify(body) : undefined
                                })];
                        });
                    }); };
                    return [4 /*yield*/, generateToken(adminA.id, adminA.role, adminA.schoolId)];
                case 5:
                    tokenA = _a.sent();
                    return [4 /*yield*/, generateToken(adminB.id, adminB.role, adminB.schoolId)];
                case 6:
                    tokenB = _a.sent();
                    // Test 1: Admin A creates a category
                    console.log('\n[Test 1] Admin A creates category...');
                    return [4 /*yield*/, mockFetch('/api/library/categories', 'POST', tokenA, { name: 'Science Fiction' })];
                case 7:
                    resCatA = _a.sent();
                    return [4 /*yield*/, resCatA.json()];
                case 8:
                    catA = _a.sent();
                    if (catA.success)
                        console.log('✅ Admin A successfully created category');
                    else
                        console.error('❌ Failed', catA);
                    // Test 2: Admin B tries to create a book using Admin A's category ID (Cross-tenant attack)
                    console.log('\n[Test 2] Admin B attempts to use Admin A category to create a book...');
                    return [4 /*yield*/, mockFetch('/api/library/books', 'POST', tokenB, {
                            categoryId: catA.data.id,
                            title: 'Hacked Book',
                            isbn: '9999',
                            author: 'Hacker',
                            totalCopies: '1'
                        })];
                case 9:
                    resBookB = _a.sent();
                    return [4 /*yield*/, resBookB.json()];
                case 10:
                    resultBookB = _a.sent();
                    console.log(resultBookB);
                    // Cleanup
                    return [4 /*yield*/, prisma.user.deleteMany({ where: { email: { in: ["adminA_".concat(timestamp, "@lib.com"), "adminB_".concat(timestamp, "@lib.com")] } } })];
                case 11:
                    // Cleanup
                    _a.sent();
                    return [4 /*yield*/, prisma.bookCategory.deleteMany({ where: { schoolId: { in: [schoolA.id, schoolB.id] } } })];
                case 12:
                    _a.sent();
                    return [4 /*yield*/, prisma.school.deleteMany({ where: { id: { in: [schoolA.id, schoolB.id] } } })];
                case 13:
                    _a.sent();
                    console.log('\n--- TESTS COMPLETED ---');
                    return [2 /*return*/];
            }
        });
    });
}
runTests().catch(console.error);
