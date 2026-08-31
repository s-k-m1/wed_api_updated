const modelConfigs = [
  {
    "model": "User",
    "delegate": "user",
    "route": "users",
    "module": "user",
    "title": "User",
    "fields": [
      {
        "name": "id",
        "type": "String",
        "optional": false,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": true
      },
      {
        "name": "fullName",
        "type": "String",
        "optional": false,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": false
      },
      {
        "name": "email",
        "type": "String",
        "optional": false,
        "isEnum": false,
        "enumValues": null,
        "unique": true,
        "default": false
      },
      {
        "name": "phone",
        "type": "String",
        "optional": true,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": false
      },
      {
        "name": "password",
        "type": "String",
        "optional": false,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": false
      },
      {
        "name": "profilePhoto",
        "type": "String",
        "optional": true,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": false
      },
      {
        "name": "role",
        "type": "Role",
        "optional": false,
        "isEnum": true,
        "enumValues": [
          "ADMIN",
          "PLANNER",
          "CLIENT"
        ],
        "unique": false,
        "default": true
      },
      {
        "name": "status",
        "type": "UserStatus",
        "optional": false,
        "isEnum": true,
        "enumValues": [
          "ACTIVE",
          "INACTIVE",
          "SUSPENDED"
        ],
        "unique": false,
        "default": true
      },
      {
        "name": "otp",
        "type": "String",
        "optional": true,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": false
      },
      {
        "name": "otpExpiry",
        "type": "DateTime",
        "optional": true,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": false
      },
      {
        "name": "createdAt",
        "type": "DateTime",
        "optional": false,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": true
      },
      {
        "name": "updatedAt",
        "type": "DateTime",
        "optional": false,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": false
      },
      {
        "name": "plannerId",
        "type": "String",
        "optional": true,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": false
      }
    ],
    "editableFields": [
      "fullName",
      "email",
      "phone",
      "password",
      "profilePhoto",
      "role",
      "status",
      "plannerId"
    ],
    "searchableFields": [
      "fullName",
      "email",
      "phone",
      "profilePhoto"
    ],
    "sortableFields": [
      "fullName",
      "email",
      "phone",
      "password",
      "profilePhoto",
      "role",
      "status"
    ],
    "roles": {
      "read": [
        "ADMIN",
        "PLANNER",
        "CLIENT"
      ],
      "create": [
        "ADMIN"
      ],
      "update": [
        "ADMIN"
      ],
      "delete": [
        "ADMIN"
      ]
    }
  },
  {
    "model": "BookingRequest",
    "delegate": "bookingRequest",
    "route": "booking-requests",
    "module": "booking-request",
    "title": "Booking Request",
    "fields": [
      {
        "name": "id",
        "type": "String",
        "optional": false,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": true
      },
      {
        "name": "clientName",
        "type": "String",
        "optional": false,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": false
      },
      {
        "name": "email",
        "type": "String",
        "optional": false,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": false
      },
      {
        "name": "phone",
        "type": "String",
        "optional": false,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": false
      },
      {
        "name": "weddingDate",
        "type": "DateTime",
        "optional": false,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": false
      },
      {
        "name": "expectedGuest",
        "type": "Int",
        "optional": false,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": false
      },
      {
        "name": "budget",
        "type": "Decimal",
        "optional": false,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": false
      },
      {
        "name": "preferredLocation",
        "type": "String",
        "optional": false,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": false
      },
      {
        "name": "message",
        "type": "String",
        "optional": true,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": false
      },
      {
        "name": "venueId",
        "type": "String",
        "optional": true,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": false
      },
      {
        "name": "vendorIds",
        "type": "String",
        "optional": true,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": false
      },
      {
        "name": "status",
        "type": "BookingRequestStatus",
        "optional": false,
        "isEnum": true,
        "enumValues": [
          "PENDING",
          "APPROVED",
          "REJECTED"
        ],
        "unique": false,
        "default": true
      },
      {
        "name": "clientId",
        "type": "String",
        "optional": true,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": false
      },
      {
        "name": "plannerId",
        "type": "String",
        "optional": true,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": false
      },
      {
        "name": "paymentMethod",
        "type": "String",
        "optional": true,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": false
      },
      {
        "name": "paymentNumber",
        "type": "String",
        "optional": true,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": false
      },
      {
        "name": "depositAmount",
        "type": "Decimal",
        "optional": true,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": false
      },
      {
        "name": "createdAt",
        "type": "DateTime",
        "optional": false,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": true
      },
      {
        "name": "updatedAt",
        "type": "DateTime",
        "optional": false,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": false
      }
    ],
    "editableFields": [
      "clientName",
      "email",
      "phone",
      "weddingDate",
      "expectedGuest",
      "budget",
      "preferredLocation",
      "message",
      "status",
      "clientId",
      "plannerId",
      "vendorIds",
      "venueId",
      "paymentMethod",
      "paymentNumber",
      "depositAmount"
    ],
    "searchableFields": [
      "clientName",
      "email",
      "phone",
      "preferredLocation",
      "message",
      "clientId"
    ],
    "sortableFields": [
      "clientName",
      "email",
      "phone",
      "weddingDate",
      "expectedGuest",
      "budget",
      "preferredLocation",
      "message",
      "status",
      "clientId"
    ],
    "roles": {
      "read": [
        "ADMIN",
        "PLANNER",
        "CLIENT"
      ],
      "create": [
        "ADMIN",
        "PLANNER",
        "CLIENT"
      ],
      "update": [
        "ADMIN",
        "PLANNER"
      ],
      "delete": [
        "ADMIN"
      ]
    }
  },
  {
    "model": "Wedding",
    "delegate": "wedding",
    "route": "weddings",
    "module": "wedding",
    "title": "Wedding",
    "fields": [
      {
        "name": "id",
        "type": "String",
        "optional": false,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": true
      },
      {
        "name": "title",
        "type": "String",
        "optional": false,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": false
      },
      {
        "name": "weddingDate",
        "type": "DateTime",
        "optional": false,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": false
      },
      {
        "name": "theme",
        "type": "String",
        "optional": true,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": false
      },
      {
        "name": "expectedGuest",
        "type": "Int",
        "optional": true,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": false
      },
      {
        "name": "progressPercentage",
        "type": "Int",
        "optional": false,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": true
      },
      {
        "name": "status",
        "type": "WeddingStatus",
        "optional": false,
        "isEnum": true,
        "enumValues": [
          "PLANNING",
          "CONFIRMED",
          "COMPLETED",
          "CANCELLED"
        ],
        "unique": false,
        "default": true
      },
      {
        "name": "notes",
        "type": "String",
        "optional": true,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": false
      },
      {
        "name": "plannerId",
        "type": "String",
        "optional": true,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": false
      },
      {
        "name": "clientId",
        "type": "String",
        "optional": false,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": false
      },
      {
        "name": "venueId",
        "type": "String",
        "optional": true,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": false
      },
      {
        "name": "bookingRequestId",
        "type": "String",
        "optional": true,
        "isEnum": false,
        "enumValues": null,
        "unique": true,
        "default": false
      },
      {
        "name": "createdAt",
        "type": "DateTime",
        "optional": false,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": true
      },
      {
        "name": "updatedAt",
        "type": "DateTime",
        "optional": false,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": false
      }
    ],
    "editableFields": [
      "title",
      "weddingDate",
      "theme",
      "expectedGuest",
      "progressPercentage",
      "status",
      "notes",
      "plannerId",
      "clientId",
      "venueId",
      "bookingRequestId"
    ],
    "searchableFields": [
      "title",
      "theme",
      "notes",
      "plannerId",
      "clientId",
      "venueId",
      "bookingRequestId"
    ],
    "sortableFields": [
      "title",
      "weddingDate",
      "theme",
      "expectedGuest",
      "progressPercentage",
      "status",
      "notes",
      "plannerId",
      "clientId",
      "venueId",
      "bookingRequestId"
    ],
    "roles": {
      "read": [
        "ADMIN",
        "PLANNER",
        "CLIENT"
      ],
      "create": [
        "ADMIN",
        "PLANNER"
      ],
      "update": [
        "ADMIN",
        "PLANNER"
      ],
      "delete": [
        "ADMIN"
      ]
    }
  },
  {
    "model": "Couple",
    "delegate": "couple",
    "route": "couples",
    "module": "couple",
    "title": "Couple",
    "fields": [
      {
        "name": "id",
        "type": "String",
        "optional": false,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": true
      },
      {
        "name": "weddingId",
        "type": "String",
        "optional": false,
        "isEnum": false,
        "enumValues": null,
        "unique": true,
        "default": false
      },
      {
        "name": "groomName",
        "type": "String",
        "optional": false,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": false
      },
      {
        "name": "groomPhone",
        "type": "String",
        "optional": true,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": false
      },
      {
        "name": "groomEmail",
        "type": "String",
        "optional": true,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": false
      },
      {
        "name": "brideName",
        "type": "String",
        "optional": false,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": false
      },
      {
        "name": "bridePhone",
        "type": "String",
        "optional": true,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": false
      },
      {
        "name": "brideEmail",
        "type": "String",
        "optional": true,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": false
      },
      {
        "name": "weddingPreference",
        "type": "String",
        "optional": true,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": false
      },
      {
        "name": "photo",
        "type": "String",
        "optional": true,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": false
      },
      {
        "name": "createdAt",
        "type": "DateTime",
        "optional": false,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": true
      },
      {
        "name": "updatedAt",
        "type": "DateTime",
        "optional": false,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": false
      }
    ],
    "editableFields": [
      "weddingId",
      "groomName",
      "groomPhone",
      "groomEmail",
      "brideName",
      "bridePhone",
      "brideEmail",
      "weddingPreference",
      "photo"
    ],
    "searchableFields": [
      "weddingId",
      "groomName",
      "groomPhone",
      "groomEmail",
      "brideName",
      "bridePhone",
      "brideEmail",
      "weddingPreference",
      "photo"
    ],
    "sortableFields": [
      "weddingId",
      "groomName",
      "groomPhone",
      "groomEmail",
      "brideName",
      "bridePhone",
      "brideEmail",
      "weddingPreference",
      "photo"
    ],
    "roles": {
      "read": [
        "ADMIN",
        "PLANNER",
        "CLIENT"
      ],
      "create": [
        "ADMIN",
        "PLANNER"
      ],
      "update": [
        "ADMIN",
        "PLANNER"
      ],
      "delete": [
        "ADMIN"
      ]
    }
  },
  {
    "model": "Venue",
    "delegate": "venue",
    "route": "venues",
    "module": "venue",
    "title": "Venue",
    "fields": [
      {
        "name": "id",
        "type": "String",
        "optional": false,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": true
      },
      {
        "name": "venueName",
        "type": "String",
        "optional": false,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": false
      },
      {
        "name": "address",
        "type": "String",
        "optional": false,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": false
      },
      {
        "name": "location",
        "type": "String",
        "optional": false,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": false
      },
      {
        "name": "capacity",
        "type": "Int",
        "optional": true,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": false
      },
      {
        "name": "priceRange",
        "type": "String",
        "optional": true,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": false
      },
      {
        "name": "gallery",
        "type": "String",
        "optional": true,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": false
      },
      {
        "name": "contactPerson",
        "type": "String",
        "optional": true,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": false
      },
      {
        "name": "contactPhone",
        "type": "String",
        "optional": true,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": false
      },
      {
        "name": "availabilityStatus",
        "type": "VendorAvailabilityStatus",
        "optional": false,
        "isEnum": true,
        "enumValues": [
          "AVAILABLE",
          "BUSY",
          "BOOKED"
        ],
        "unique": false,
        "default": true
      },
      {
        "name": "notes",
        "type": "String",
        "optional": true,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": false
      },
      {
        "name": "approvalStatus",
        "type": "ApprovalStatus",
        "optional": false,
        "isEnum": true,
        "enumValues": [
          "PENDING",
          "APPROVED",
          "REJECTED"
        ],
        "unique": false,
        "default": true
      },
      {
        "name": "createdAt",
        "type": "DateTime",
        "optional": false,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": true
      },
      {
        "name": "updatedAt",
        "type": "DateTime",
        "optional": false,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": false
      }
    ],
    "editableFields": [
      "venueName",
      "address",
      "location",
      "capacity",
      "priceRange",
      "gallery",
      "contactPerson",
      "contactPhone",
      "availabilityStatus",
      "notes",
      "approvalStatus"
    ],
    "searchableFields": [
      "venueName",
      "address",
      "location",
      "priceRange",
      "gallery",
      "contactPerson",
      "contactPhone",
      "notes"
    ],
    "sortableFields": [
      "venueName",
      "address",
      "location",
      "capacity",
      "priceRange",
      "gallery",
      "contactPerson",
      "contactPhone",
      "availabilityStatus",
      "notes"
    ],
    "fieldPermissions": {
      "approvalStatus": {
        "create": ["ADMIN"],
        "update": ["ADMIN"]
      }
    },
    "roles": {
      "read": [
        "ADMIN",
        "PLANNER",
        "CLIENT"
      ],
      "create": [
        "ADMIN",
        "PLANNER"
      ],
      "update": [
        "ADMIN",
        "PLANNER"
      ],
      "delete": [
        "ADMIN"
      ]
    }
  },
  {
    "model": "Guest",
    "delegate": "guest",
    "route": "guests",
    "module": "guest",
    "title": "Guest",
    "fields": [
      {
        "name": "id",
        "type": "String",
        "optional": false,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": true
      },
      {
        "name": "weddingId",
        "type": "String",
        "optional": false,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": false
      },
      {
        "name": "fullName",
        "type": "String",
        "optional": false,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": false
      },
      {
        "name": "phone",
        "type": "String",
        "optional": true,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": false
      },
      {
        "name": "email",
        "type": "String",
        "optional": true,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": false
      },
      {
        "name": "guestSide",
        "type": "GuestSide",
        "optional": true,
        "isEnum": true,
        "enumValues": [
          "BRIDE_FAMILY",
          "GROOM_FAMILY",
          "FRIENDS",
          "OFFICE",
          "VIP",
          "OTHERS"
        ],
        "unique": false,
        "default": false
      },
      {
        "name": "guestGroup",
        "type": "String",
        "optional": true,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": false
      },
      {
        "name": "mealPreference",
        "type": "String",
        "optional": true,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": false
      },
      {
        "name": "vip",
        "type": "Boolean",
        "optional": false,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": true
      },
      {
        "name": "createdAt",
        "type": "DateTime",
        "optional": false,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": true
      },
      {
        "name": "updatedAt",
        "type": "DateTime",
        "optional": false,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": false
      }
    ],
    "editableFields": [
      "weddingId",
      "fullName",
      "phone",
      "email",
      "guestSide",
      "guestGroup",
      "mealPreference",
      "vip"
    ],
    "searchableFields": [
      "weddingId",
      "fullName",
      "phone",
      "email",
      "guestGroup",
      "mealPreference"
    ],
    "sortableFields": [
      "weddingId",
      "fullName",
      "phone",
      "email",
      "guestSide",
      "guestGroup",
      "mealPreference",
      "vip"
    ],
    "roles": {
      "read": [
        "ADMIN",
        "PLANNER",
        "CLIENT"
      ],
      "create": [
        "ADMIN",
        "PLANNER"
      ],
      "update": [
        "ADMIN",
        "PLANNER"
      ],
      "delete": [
        "ADMIN"
      ]
    }
  },
  {
    "model": "InvitationTemplate",
    "delegate": "invitationTemplate",
    "route": "invitation-templates",
    "module": "invitation-template",
    "title": "Invitation Template",
    "fields": [
      {
        "name": "id",
        "type": "String",
        "optional": false,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": true
      },
      {
        "name": "templateName",
        "type": "String",
        "optional": false,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": false
      },
      {
        "name": "category",
        "type": "String",
        "optional": true,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": false
      },
      {
        "name": "previewImage",
        "type": "String",
        "optional": true,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": false
      },
      {
        "name": "isActive",
        "type": "Boolean",
        "optional": false,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": true
      },
      {
        "name": "createdAt",
        "type": "DateTime",
        "optional": false,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": true
      },
      {
        "name": "updatedAt",
        "type": "DateTime",
        "optional": false,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": false
      }
    ],
    "editableFields": [
      "templateName",
      "category",
      "previewImage",
      "isActive"
    ],
    "searchableFields": [
      "templateName",
      "category",
      "previewImage"
    ],
    "sortableFields": [
      "templateName",
      "category",
      "previewImage",
      "isActive"
    ],
    "roles": {
      "read": [
        "ADMIN",
        "PLANNER",
        "CLIENT"
      ],
      "create": [
        "ADMIN",
        "PLANNER"
      ],
      "update": [
        "ADMIN",
        "PLANNER"
      ],
      "delete": [
        "ADMIN"
      ]
    }
  },
  {
    "model": "Invitation",
    "delegate": "invitation",
    "route": "invitations",
    "module": "invitation",
    "title": "Invitation",
    "fields": [
      {
        "name": "id",
        "type": "String",
        "optional": false,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": true
      },
      {
        "name": "weddingId",
        "type": "String",
        "optional": false,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": false
      },
      {
        "name": "guestId",
        "type": "String",
        "optional": false,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": false
      },
      {
        "name": "templateId",
        "type": "String",
        "optional": true,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": false
      },
      {
        "name": "invitationType",
        "type": "InvitationType",
        "optional": false,
        "isEnum": true,
        "enumValues": [
          "DIGITAL",
          "PRINTED"
        ],
        "unique": false,
        "default": false
      },
      {
        "name": "sentDate",
        "type": "DateTime",
        "optional": true,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": false
      },
      {
        "name": "openedDate",
        "type": "DateTime",
        "optional": true,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": false
      },
      {
        "name": "respondedAt",
        "type": "DateTime",
        "optional": true,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": false
      },
      {
        "name": "status",
        "type": "InvitationStatus",
        "optional": false,
        "isEnum": true,
        "enumValues": [
          "SENT",
          "OPENED",
          "CLICKED",
          "RESPONDED"
        ],
        "unique": false,
        "default": true
      },
      {
        "name": "createdAt",
        "type": "DateTime",
        "optional": false,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": true
      }
    ],
    "editableFields": [
      "weddingId",
      "guestId",
      "templateId",
      "invitationType",
      "sentDate",
      "openedDate",
      "respondedAt",
      "status"
    ],
    "searchableFields": [
      "weddingId",
      "guestId",
      "templateId"
    ],
    "sortableFields": [
      "weddingId",
      "guestId",
      "templateId",
      "invitationType",
      "sentDate",
      "openedDate",
      "respondedAt",
      "status"
    ],
    "roles": {
      "read": [
        "ADMIN",
        "PLANNER",
        "CLIENT"
      ],
      "create": [
        "ADMIN",
        "PLANNER",
        "CLIENT"
      ],
      "update": [
        "ADMIN",
        "PLANNER",
        "CLIENT"
      ],
      "delete": [
        "ADMIN",
        "PLANNER"
      ]
    }
  },
  {
    "model": "RSVP",
    "delegate": "rSVP",
    "route": "rsvps",
    "module": "rsvp",
    "title": "RSVP",
    "fields": [
      {
        "name": "id",
        "type": "String",
        "optional": false,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": true
      },
      {
        "name": "guestId",
        "type": "String",
        "optional": false,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": false
      },
      {
        "name": "weddingId",
        "type": "String",
        "optional": false,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": false
      },
      {
        "name": "invitationId",
        "type": "String",
        "optional": true,
        "isEnum": false,
        "enumValues": null,
        "unique": true,
        "default": false
      },
      {
        "name": "responseStatus",
        "type": "RSVPStatus",
        "optional": false,
        "isEnum": true,
        "enumValues": [
          "ACCEPTED",
          "DECLINED",
          "MAYBE",
          "PENDING"
        ],
        "unique": false,
        "default": true
      },
      {
        "name": "numberOfGuest",
        "type": "Int",
        "optional": false,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": true
      },
      {
        "name": "remarks",
        "type": "String",
        "optional": true,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": false
      },
      {
        "name": "respondedAt",
        "type": "DateTime",
        "optional": true,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": false
      },
      {
        "name": "createdAt",
        "type": "DateTime",
        "optional": false,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": true
      }
    ],
    "editableFields": [
      "guestId",
      "weddingId",
      "invitationId",
      "responseStatus",
      "numberOfGuest",
      "remarks",
      "respondedAt"
    ],
    "searchableFields": [
      "guestId",
      "weddingId",
      "invitationId",
      "remarks"
    ],
    "sortableFields": [
      "guestId",
      "weddingId",
      "invitationId",
      "responseStatus",
      "numberOfGuest",
      "remarks",
      "respondedAt"
    ],
    "roles": {
      "read": [
        "ADMIN",
        "PLANNER",
        "CLIENT"
      ],
      "create": [
        "ADMIN",
        "PLANNER",
        "CLIENT"
      ],
      "update": [
        "ADMIN",
        "PLANNER",
        "CLIENT"
      ],
      "delete": [
        "ADMIN",
        "PLANNER"
      ]
    }
  },
  {
    "model": "SeatingTable",
    "delegate": "seatingTable",
    "route": "seating-tables",
    "module": "seating-table",
    "title": "Seating Table",
    "fields": [
      {
        "name": "id",
        "type": "String",
        "optional": false,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": true
      },
      {
        "name": "weddingId",
        "type": "String",
        "optional": false,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": false
      },
      {
        "name": "tableName",
        "type": "String",
        "optional": false,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": false
      },
      {
        "name": "tableType",
        "type": "TableType",
        "optional": true,
        "isEnum": true,
        "enumValues": [
          "ROUND",
          "SQUARE",
          "VIP",
          "FAMILY"
        ],
        "unique": false,
        "default": false
      },
      {
        "name": "capacity",
        "type": "Int",
        "optional": true,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": false
      },
      {
        "name": "location",
        "type": "String",
        "optional": true,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": false
      },
      {
        "name": "createdAt",
        "type": "DateTime",
        "optional": false,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": true
      }
    ],
    "editableFields": [
      "weddingId",
      "tableName",
      "tableType",
      "capacity",
      "location"
    ],
    "searchableFields": [
      "weddingId",
      "tableName",
      "location"
    ],
    "sortableFields": [
      "weddingId",
      "tableName",
      "tableType",
      "capacity",
      "location"
    ],
    "roles": {
      "read": [
        "ADMIN",
        "PLANNER",
        "CLIENT"
      ],
      "create": [
        "ADMIN",
        "PLANNER"
      ],
      "update": [
        "ADMIN",
        "PLANNER"
      ],
      "delete": [
        "ADMIN"
      ]
    }
  },
  {
    "model": "SeatingAssignment",
    "delegate": "seatingAssignment",
    "route": "seating-assignments",
    "module": "seating-assignment",
    "title": "Seating Assignment",
    "fields": [
      {
        "name": "id",
        "type": "String",
        "optional": false,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": true
      },
      {
        "name": "tableId",
        "type": "String",
        "optional": false,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": false
      },
      {
        "name": "guestId",
        "type": "String",
        "optional": false,
        "isEnum": false,
        "enumValues": null,
        "unique": true,
        "default": false
      },
      {
        "name": "seatNo",
        "type": "String",
        "optional": true,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": false
      },
      {
        "name": "createdAt",
        "type": "DateTime",
        "optional": false,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": true
      }
    ],
    "editableFields": [
      "tableId",
      "guestId",
      "seatNo"
    ],
    "searchableFields": [
      "tableId",
      "guestId",
      "seatNo"
    ],
    "sortableFields": [
      "tableId",
      "guestId",
      "seatNo"
    ],
    "roles": {
      "read": [
        "ADMIN",
        "PLANNER",
        "CLIENT"
      ],
      "create": [
        "ADMIN",
        "PLANNER"
      ],
      "update": [
        "ADMIN",
        "PLANNER"
      ],
      "delete": [
        "ADMIN"
      ]
    }
  },
  {
    "model": "Vendor",
    "delegate": "vendor",
    "route": "vendors",
    "module": "vendor",
    "title": "Vendor",
    "fields": [
      {
        "name": "id",
        "type": "String",
        "optional": false,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": true
      },
      {
        "name": "vendorName",
        "type": "String",
        "optional": false,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": false
      },
      {
        "name": "category",
        "type": "String",
        "optional": false,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": false
      },
      {
        "name": "phone",
        "type": "String",
        "optional": true,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": false
      },
      {
        "name": "email",
        "type": "String",
        "optional": true,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": false
      },
      {
        "name": "website",
        "type": "String",
        "optional": true,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": false
      },
      {
        "name": "address",
        "type": "String",
        "optional": true,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": false
      },
      {
        "name": "startingPrice",
        "type": "Decimal",
        "optional": true,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": false
      },
      {
        "name": "averageRating",
        "type": "Float",
        "optional": true,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": false
      },
      {
        "name": "availabilityStatus",
        "type": "VendorAvailabilityStatus",
        "optional": false,
        "isEnum": true,
        "enumValues": [
          "AVAILABLE",
          "BUSY",
          "BOOKED"
        ],
        "unique": false,
        "default": true
      },
      {
        "name": "responseTime",
        "type": "String",
        "optional": true,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": false
      },
      {
        "name": "notes",
        "type": "String",
        "optional": true,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": false
      },
      {
        "name": "logo",
        "type": "String",
        "optional": true,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": false
      },
      {
        "name": "approvalStatus",
        "type": "ApprovalStatus",
        "optional": false,
        "isEnum": true,
        "enumValues": [
          "PENDING",
          "APPROVED",
          "REJECTED"
        ],
        "unique": false,
        "default": true
      },
      {
        "name": "createdAt",
        "type": "DateTime",
        "optional": false,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": true
      },
      {
        "name": "updatedAt",
        "type": "DateTime",
        "optional": false,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": false
      }
    ],
    "editableFields": [
      "vendorName",
      "category",
      "phone",
      "email",
      "website",
      "address",
      "startingPrice",
      "averageRating",
      "availabilityStatus",
      "responseTime",
      "notes",
      "logo",
      "approvalStatus"
    ],
    "searchableFields": [
      "vendorName",
      "category",
      "phone",
      "email",
      "website",
      "address",
      "responseTime",
      "notes"
    ],
    "sortableFields": [
      "vendorName",
      "category",
      "phone",
      "email",
      "website",
      "address",
      "startingPrice",
      "averageRating",
      "availabilityStatus",
      "responseTime",
      "notes"
    ],
    "fieldPermissions": {
      "approvalStatus": {
        "create": ["ADMIN"],
        "update": ["ADMIN"]
      },
      "averageRating": {
        "create": ["ADMIN"],
        "update": ["ADMIN"]
      }
    },
    "roles": {
      "read": [
        "ADMIN",
        "PLANNER",
        "CLIENT"
      ],
      "create": [
        "ADMIN",
        "PLANNER"
      ],
      "update": [
        "ADMIN",
        "PLANNER"
      ],
      "delete": [
        "ADMIN"
      ]
    }
  },
  {
    "model": "VendorReview",
    "delegate": "vendorReview",
    "route": "vendor-reviews",
    "module": "vendor-review",
    "title": "Vendor Review",
    "fields": [
      {
        "name": "id",
        "type": "String",
        "optional": false,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": true
      },
      {
        "name": "vendorId",
        "type": "String",
        "optional": false,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": false
      },
      {
        "name": "userId",
        "type": "String",
        "optional": false,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": false
      },
      {
        "name": "rating",
        "type": "Int",
        "optional": false,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": false
      },
      {
        "name": "review",
        "type": "String",
        "optional": true,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": false
      },
      {
        "name": "createdAt",
        "type": "DateTime",
        "optional": false,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": true
      }
    ],
    "editableFields": [
      "vendorId",
      "userId",
      "rating",
      "review"
    ],
    "searchableFields": [
      "vendorId",
      "userId",
      "review"
    ],
    "sortableFields": [
      "vendorId",
      "userId",
      "rating",
      "review"
    ],
    "roles": {
      "read": [
        "ADMIN",
        "PLANNER",
        "CLIENT"
      ],
      "create": [
        "ADMIN",
        "PLANNER",
        "CLIENT"
      ],
      "update": [
        "ADMIN",
        "CLIENT"
      ],
      "delete": [
        "ADMIN",
        "CLIENT"
      ]
    }
  },
  {
    "model": "WeddingVendor",
    "delegate": "weddingVendor",
    "route": "wedding-vendors",
    "module": "wedding-vendor",
    "title": "Wedding Vendor",
    "fields": [
      {
        "name": "id",
        "type": "String",
        "optional": false,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": true
      },
      {
        "name": "weddingId",
        "type": "String",
        "optional": false,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": false
      },
      {
        "name": "vendorId",
        "type": "String",
        "optional": false,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": false
      },
      {
        "name": "serviceType",
        "type": "String",
        "optional": true,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": false
      },
      {
        "name": "contractPrice",
        "type": "Decimal",
        "optional": true,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": false
      },
      {
        "name": "advancePaid",
        "type": "Decimal",
        "optional": true,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": false
      },
      {
        "name": "remainingAmount",
        "type": "Decimal",
        "optional": true,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": false
      },
      {
        "name": "bookingDate",
        "type": "DateTime",
        "optional": true,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": false
      },
      {
        "name": "status",
        "type": "WeddingVendorStatus",
        "optional": false,
        "isEnum": true,
        "enumValues": [
          "REQUESTED",
          "CONFIRMED",
          "IN_PROGRESS",
          "COMPLETED",
          "CANCELLED"
        ],
        "unique": false,
        "default": true
      },
      {
        "name": "notes",
        "type": "String",
        "optional": true,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": false
      },
      {
        "name": "createdAt",
        "type": "DateTime",
        "optional": false,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": true
      }
    ],
    "editableFields": [
      "weddingId",
      "vendorId",
      "serviceType",
      "contractPrice",
      "advancePaid",
      "remainingAmount",
      "bookingDate",
      "status",
      "notes"
    ],
    "searchableFields": [
      "weddingId",
      "vendorId",
      "serviceType",
      "notes"
    ],
    "sortableFields": [
      "weddingId",
      "vendorId",
      "serviceType",
      "contractPrice",
      "advancePaid",
      "remainingAmount",
      "bookingDate",
      "status",
      "notes"
    ],
    "roles": {
      "read": [
        "ADMIN",
        "PLANNER",
        "CLIENT"
      ],
      "create": [
        "ADMIN",
        "PLANNER"
      ],
      "update": [
        "ADMIN",
        "PLANNER"
      ],
      "delete": [
        "ADMIN"
      ]
    }
  },
  {
    "model": "Budget",
    "delegate": "budget",
    "route": "budgets",
    "module": "budget",
    "title": "Budget",
    "fields": [
      {
        "name": "id",
        "type": "String",
        "optional": false,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": true
      },
      {
        "name": "weddingId",
        "type": "String",
        "optional": false,
        "isEnum": false,
        "enumValues": null,
        "unique": true,
        "default": false
      },
      {
        "name": "totalBudget",
        "type": "Decimal",
        "optional": false,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": false
      },
      {
        "name": "spentAmount",
        "type": "Decimal",
        "optional": false,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": true
      },
      {
        "name": "remainingBudget",
        "type": "Decimal",
        "optional": false,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": true
      },
      {
        "name": "createdAt",
        "type": "DateTime",
        "optional": false,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": true
      },
      {
        "name": "updatedAt",
        "type": "DateTime",
        "optional": false,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": false
      }
    ],
    "editableFields": [
      "weddingId",
      "totalBudget",
      "spentAmount",
      "remainingBudget"
    ],
    "searchableFields": [
      "weddingId"
    ],
    "sortableFields": [
      "weddingId",
      "totalBudget",
      "spentAmount",
      "remainingBudget"
    ],
    "roles": {
      "read": [
        "ADMIN",
        "PLANNER",
        "CLIENT"
      ],
      "create": [
        "ADMIN",
        "PLANNER"
      ],
      "update": [
        "ADMIN",
        "PLANNER",
        "CLIENT"
      ],
      "delete": [
        "ADMIN"
      ]
    }
  },
  {
    "model": "Expense",
    "delegate": "expense",
    "route": "expenses",
    "module": "expense",
    "title": "Expense",
    "fields": [
      {
        "name": "id",
        "type": "String",
        "optional": false,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": true
      },
      {
        "name": "weddingId",
        "type": "String",
        "optional": false,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": false
      },
      {
        "name": "budgetId",
        "type": "String",
        "optional": true,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": false
      },
      {
        "name": "category",
        "type": "String",
        "optional": false,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": false
      },
      {
        "name": "description",
        "type": "String",
        "optional": true,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": false
      },
      {
        "name": "amount",
        "type": "Decimal",
        "optional": false,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": false
      },
      {
        "name": "expenseDate",
        "type": "DateTime",
        "optional": false,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": true
      },
      {
        "name": "paymentStatus",
        "type": "PaymentStatus",
        "optional": false,
        "isEnum": true,
        "enumValues": [
          "PAID",
          "PENDING",
          "FAILED",
          "PARTIAL",
          "UNPAID"
        ],
        "unique": false,
        "default": true
      },
      {
        "name": "createdAt",
        "type": "DateTime",
        "optional": false,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": true
      }
    ],
    "editableFields": [
      "weddingId",
      "budgetId",
      "category",
      "description",
      "amount",
      "expenseDate",
      "paymentStatus"
    ],
    "searchableFields": [
      "weddingId",
      "budgetId",
      "category",
      "description"
    ],
    "sortableFields": [
      "weddingId",
      "budgetId",
      "category",
      "description",
      "amount",
      "expenseDate",
      "paymentStatus"
    ],
    "roles": {
      "read": [
        "ADMIN",
        "PLANNER",
        "CLIENT"
      ],
      "create": [
        "ADMIN",
        "PLANNER"
      ],
      "update": [
        "ADMIN",
        "PLANNER"
      ],
      "delete": [
        "ADMIN"
      ]
    }
  },
  {
    "model": "Payment",
    "delegate": "payment",
    "route": "payments",
    "module": "payment",
    "title": "Payment",
    "fields": [
      {
        "name": "id",
        "type": "String",
        "optional": false,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": true
      },
      {
        "name": "weddingId",
        "type": "String",
        "optional": false,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": false
      },
      {
        "name": "vendorId",
        "type": "String",
        "optional": true,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": false
      },
      {
        "name": "amount",
        "type": "Decimal",
        "optional": false,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": false
      },
      {
        "name": "paymentMethod",
        "type": "PaymentMethod",
        "optional": false,
        "isEnum": true,
        "enumValues": [
          "CASH",
          "BANK_TRANSFER",
          "CARD",
          "CHEQUE",
          "ESEWA",
          "KHALTI"
        ],
        "unique": false,
        "default": false
      },
      {
        "name": "paymentStatus",
        "type": "PaymentStatus",
        "optional": false,
        "isEnum": true,
        "enumValues": [
          "PAID",
          "PENDING",
          "FAILED",
          "PARTIAL",
          "UNPAID"
        ],
        "unique": false,
        "default": true
      },
      {
        "name": "paymentDate",
        "type": "DateTime",
        "optional": false,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": true
      },
       {
         "name": "notes",
         "type": "String",
         "optional": true,
         "isEnum": false,
         "enumValues": null,
         "unique": false,
         "default": false
       },
       {
         "name": "pidx",
         "type": "String",
         "optional": true,
         "isEnum": false,
         "enumValues": null,
         "unique": true,
         "default": false
       },
       {
         "name": "paidById",
        "type": "String",
        "optional": true,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": false
      },
      {
        "name": "paidDate",
        "type": "DateTime",
        "optional": true,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": false
      },
      {
        "name": "paymentType",
        "type": "String",
        "optional": true,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": true
      },
      {
        "name": "transactionId",
        "type": "String",
        "optional": true,
        "isEnum": false,
        "enumValues": null,
        "unique": true,
        "default": false
      },
      {
        "name": "createdAt",
        "type": "DateTime",
        "optional": false,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": true
      }
    ],
    "editableFields": [
      "weddingId",
      "vendorId",
      "amount",
      "paymentMethod",
      "paymentStatus",
      "paymentDate",
      "notes"
    ],
    "searchableFields": [
      "weddingId",
      "vendorId",
      "notes"
    ],
    "sortableFields": [
      "weddingId",
      "vendorId",
      "amount",
      "paymentMethod",
      "paymentStatus",
      "paymentDate",
      "notes"
    ],
    "fieldPermissions": {
      "paymentStatus": {
        "create": ["ADMIN"],
        "update": ["ADMIN"]
      }
    },
    "roles": {
      "read": [
        "ADMIN",
        "PLANNER",
        "CLIENT"
      ],
      "create": [
        "ADMIN",
        "PLANNER"
      ],
      "update": [
        "ADMIN",
        "PLANNER"
      ],
      "delete": [
        "ADMIN"
      ]
    }
  },
  {
    "model": "Task",
    "delegate": "task",
    "route": "tasks",
    "module": "task",
    "title": "Task",
    "fields": [
      {
        "name": "id",
        "type": "String",
        "optional": false,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": true
      },
      {
        "name": "weddingId",
        "type": "String",
        "optional": false,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": false
      },
      {
        "name": "assignedToId",
        "type": "String",
        "optional": true,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": false
      },
      {
        "name": "taskName",
        "type": "String",
        "optional": false,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": false
      },
      {
        "name": "description",
        "type": "String",
        "optional": true,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": false
      },
      {
        "name": "priority",
        "type": "TaskPriority",
        "optional": false,
        "isEnum": true,
        "enumValues": [
          "HIGH",
          "MEDIUM",
          "LOW"
        ],
        "unique": false,
        "default": true
      },
      {
        "name": "status",
        "type": "TaskStatus",
        "optional": false,
        "isEnum": true,
        "enumValues": [
          "PENDING",
          "IN_PROGRESS",
          "COMPLETED"
        ],
        "unique": false,
        "default": true
      },
      {
        "name": "dueDate",
        "type": "DateTime",
        "optional": true,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": false
      },
      {
        "name": "reminderDate",
        "type": "DateTime",
        "optional": true,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": false
      },
      {
        "name": "isReminderSent",
        "type": "Boolean",
        "optional": false,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": true
      },
      {
        "name": "createdAt",
        "type": "DateTime",
        "optional": false,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": true
      },
      {
        "name": "updatedAt",
        "type": "DateTime",
        "optional": false,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": false
      }
    ],
    "editableFields": [
      "weddingId",
      "assignedToId",
      "taskName",
      "description",
      "priority",
      "status",
      "dueDate",
      "reminderDate",
      "isReminderSent"
    ],
    "searchableFields": [
      "weddingId",
      "assignedToId",
      "taskName",
      "description"
    ],
    "sortableFields": [
      "weddingId",
      "assignedToId",
      "taskName",
      "description",
      "priority",
      "status",
      "dueDate",
      "reminderDate",
      "isReminderSent"
    ],
    "roles": {
      "read": [
        "ADMIN",
        "PLANNER",
        "CLIENT"
      ],
      "create": [
        "ADMIN",
        "PLANNER"
      ],
      "update": [
        "ADMIN",
        "PLANNER"
      ],
      "delete": [
        "ADMIN"
      ]
    }
  },
  {
    "model": "CalendarEvent",
    "delegate": "calendarEvent",
    "route": "calendar-events",
    "module": "calendar-event",
    "title": "Calendar Event",
    "fields": [
      {
        "name": "id",
        "type": "String",
        "optional": false,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": true
      },
      {
        "name": "weddingId",
        "type": "String",
        "optional": false,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": false
      },
      {
        "name": "createdById",
        "type": "String",
        "optional": true,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": false
      },
      {
        "name": "title",
        "type": "String",
        "optional": false,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": false
      },
      {
        "name": "description",
        "type": "String",
        "optional": true,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": false
      },
      {
        "name": "eventType",
        "type": "EventType",
        "optional": false,
        "isEnum": true,
        "enumValues": [
          "WEDDING",
          "MEETING",
          "PAYMENT",
          "TASK",
          "OTHER"
        ],
        "unique": false,
        "default": false
      },
      {
        "name": "startDateTime",
        "type": "DateTime",
        "optional": false,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": false
      },
      {
        "name": "endDateTime",
        "type": "DateTime",
        "optional": true,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": false
      },
      {
        "name": "location",
        "type": "String",
        "optional": true,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": false
      },
      {
        "name": "createdAt",
        "type": "DateTime",
        "optional": false,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": true
      },
      {
        "name": "updatedAt",
        "type": "DateTime",
        "optional": false,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": false
      }
    ],
    "editableFields": [
      "weddingId",
      "createdById",
      "title",
      "description",
      "eventType",
      "startDateTime",
      "endDateTime",
      "location"
    ],
    "searchableFields": [
      "weddingId",
      "createdById",
      "title",
      "description",
      "location"
    ],
    "sortableFields": [
      "weddingId",
      "createdById",
      "title",
      "description",
      "eventType",
      "startDateTime",
      "endDateTime",
      "location"
    ],
    "roles": {
      "read": [
        "ADMIN",
        "PLANNER",
        "CLIENT"
      ],
      "create": [
        "ADMIN",
        "PLANNER"
      ],
      "update": [
        "ADMIN",
        "PLANNER"
      ],
      "delete": [
        "ADMIN"
      ]
    }
  },
  {
    "model": "Report",
    "delegate": "report",
    "route": "reports",
    "module": "report",
    "title": "Report",
    "fields": [
      {
        "name": "id",
        "type": "String",
        "optional": false,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": true
      },
      {
        "name": "weddingId",
        "type": "String",
        "optional": false,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": false
      },
      {
        "name": "generatedById",
        "type": "String",
        "optional": true,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": false
      },
      {
        "name": "reportType",
        "type": "ReportType",
        "optional": false,
        "isEnum": true,
        "enumValues": [
          "WEDDING_SUMMARY",
          "BUDGET_SUMMARY",
          "GUEST_SUMMARY",
          "RSVP_SUMMARY",
          "VENDOR_SUMMARY",
          "EXPENSE_SUMMARY"
        ],
        "unique": false,
        "default": false
      },
      {
        "name": "dateRangeStart",
        "type": "DateTime",
        "optional": true,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": false
      },
      {
        "name": "dateRangeEnd",
        "type": "DateTime",
        "optional": true,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": false
      },
      {
        "name": "generatedAt",
        "type": "DateTime",
        "optional": false,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": true
      }
    ],
    "editableFields": [
      "weddingId",
      "generatedById",
      "reportType",
      "dateRangeStart",
      "dateRangeEnd"
    ],
    "searchableFields": [
      "weddingId",
      "generatedById"
    ],
    "sortableFields": [
      "weddingId",
      "generatedById",
      "reportType",
      "dateRangeStart",
      "dateRangeEnd",
      "generatedAt"
    ],
    "roles": {
      "read": [
        "ADMIN",
        "PLANNER",
        "CLIENT"
      ],
      "create": [
        "ADMIN",
        "PLANNER"
      ],
      "update": [
        "ADMIN",
        "PLANNER"
      ],
      "delete": [
        "ADMIN"
      ]
    }
  },
  {
    "model": "Notification",
    "delegate": "notification",
    "route": "notifications",
    "module": "notification",
    "title": "Notification",
    "fields": [
      {
        "name": "id",
        "type": "String",
        "optional": false,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": true
      },
      {
        "name": "recipientId",
        "type": "String",
        "optional": false,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": false
      },
      {
        "name": "senderId",
        "type": "String",
        "optional": true,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": false
      },
      {
        "name": "noticeId",
        "type": "String",
        "optional": true,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": false
      },
      {
        "name": "type",
        "type": "NotificationType",
        "optional": false,
        "isEnum": true,
        "enumValues": [
          "WEDDING",
          "PAYMENT",
          "RSVP",
          "TASK",
          "VENDOR",
          "INVITATION",
          "SYSTEM"
        ],
        "unique": false,
        "default": false
      },
      {
        "name": "title",
        "type": "String",
        "optional": false,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": false
      },
      {
        "name": "message",
        "type": "String",
        "optional": false,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": false
      },
      {
        "name": "isRead",
        "type": "Boolean",
        "optional": false,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": true
      },
      {
        "name": "priority",
        "type": "NotificationPriority",
        "optional": false,
        "isEnum": true,
        "enumValues": [
          "HIGH",
          "MEDIUM",
          "LOW"
        ],
        "unique": false,
        "default": true
      },
      {
        "name": "readAt",
        "type": "DateTime",
        "optional": true,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": false
      },
      {
        "name": "createdAt",
        "type": "DateTime",
        "optional": false,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": true
      }
    ],
    "editableFields": [
      "recipientId",
      "senderId",
      "type",
      "title",
      "message",
      "isRead",
      "priority"
    ],
    "searchableFields": [
      "recipientId",
      "senderId",
      "title",
      "message"
    ],
    "sortableFields": [
      "recipientId",
      "senderId",
      "type",
      "title",
      "message",
      "isRead",
      "priority"
    ],
    "roles": {
      "read": [
        "ADMIN",
        "PLANNER",
        "CLIENT"
      ],
      "create": [
        "ADMIN",
        "PLANNER"
      ],
      "update": [
        "ADMIN",
        "PLANNER",
        "CLIENT"
      ],
      "delete": [
        "ADMIN",
        "PLANNER",
        "CLIENT"
      ]
    }
  },
  {
    "model": "Notice",
    "delegate": "notice",
    "route": "notices",
    "module": "notice",
    "title": "Notice",
    "fields": [
      {
        "name": "id",
        "type": "String",
        "optional": false,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": true
      },
      {
        "name": "title",
        "type": "String",
        "optional": false,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": false
      },
      {
        "name": "content",
        "type": "String",
        "optional": true,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": false
      },
      {
        "name": "clientMessage",
        "type": "String",
        "optional": true,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": false
      },
      {
        "name": "plannerMessage",
        "type": "String",
        "optional": true,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": false
      },
      {
        "name": "targetType",
        "type": "String",
        "optional": false,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": true
      },
      {
        "name": "priority",
        "type": "String",
        "optional": false,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": true
      },
      {
        "name": "createdById",
        "type": "String",
        "optional": false,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": false
      },
      {
        "name": "createdAt",
        "type": "DateTime",
        "optional": false,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": true
      },
      {
        "name": "updatedAt",
        "type": "DateTime",
        "optional": false,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": false
      }
    ],
    "editableFields": [
      "title",
      "content",
      "clientMessage",
      "plannerMessage",
      "targetType",
      "priority"
    ],
    "searchableFields": [
      "title",
      "content",
      "clientMessage",
      "plannerMessage"
    ],
    "sortableFields": [
      "title",
      "priority",
      "targetType",
      "createdAt"
    ],
    "roles": {
      "read": ["ADMIN", "PLANNER", "CLIENT"],
      "create": ["ADMIN", "PLANNER"],
      "update": ["ADMIN", "PLANNER"],
      "delete": ["ADMIN", "PLANNER"]
    }
  },
  {
    "model": "ClientPortal",
    "delegate": "clientPortal",
    "route": "client-portals",
    "module": "client-portal",
    "title": "Client Portal",
    "fields": [
      {
        "name": "id",
        "type": "String",
        "optional": false,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": true
      },
      {
        "name": "clientId",
        "type": "String",
        "optional": false,
        "isEnum": false,
        "enumValues": null,
        "unique": true,
        "default": false
      },
      {
        "name": "portalStatus",
        "type": "String",
        "optional": false,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": true
      },
      {
        "name": "createdAt",
        "type": "DateTime",
        "optional": false,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": true
      },
      {
        "name": "updatedAt",
        "type": "DateTime",
        "optional": false,
        "isEnum": false,
        "enumValues": null,
        "unique": false,
        "default": false
      }
    ],
    "editableFields": [
      "clientId",
      "portalStatus"
    ],
    "searchableFields": [
      "portalStatus"
    ],
    "sortableFields": [
      "portalStatus",
      "createdAt"
    ],
    "fieldPermissions": {
      "clientId": {
        "create": ["ADMIN", "PLANNER"],
        "update": ["ADMIN", "PLANNER"]
      },
      "portalStatus": {
        "create": ["ADMIN"],
        "update": ["ADMIN"]
      }
    },
    "roles": {
      "read": ["ADMIN", "PLANNER", "CLIENT"],
      "create": ["ADMIN", "PLANNER"],
      "update": ["ADMIN", "PLANNER", "CLIENT"],
      "delete": ["ADMIN"]
    }
  }
];

function getModelConfig(model) {
  const config = modelConfigs.find((item) => item.model === model || item.route === model || item.delegate === model);
  if (!config) throw new Error(`Unknown model config: ${model}`);
  return config;
}

module.exports = { modelConfigs, getModelConfig };
