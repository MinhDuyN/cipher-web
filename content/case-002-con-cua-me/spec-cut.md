# SPEC-CUT · Gói chơi thử mù

---

## GÓI STAGE 0 (Dán vào Prompt 2B — Lượt 1)

## A1. Tổng quan [PUBLIC]

> **Hai điểm cần bạn biết trước khi làm phần B:**
> - Mã vụ án chính thức: `case-002-con-cua-me`.
> - Vụ việc xảy ra năm 2026, sau khi bỏ cấp huyện, nên hồ sơ dùng "Công an xã" và "Cơ quan CSĐT Công an tỉnh".

- **Slug:** `case-002-con-cua-me`
- **Tiêu đề:** Trang thứ hai
- **Địa điểm:** Nhà bà Tần, thôn Đông Trại, xã Vân Lãng (hư cấu), tỉnh Ninh Bình
- **Ngày xảy ra:** tối Chủ nhật 22/11/2026 (14/10 âm lịch, trăng sáng)

**Briefing:**

> 05:15 sáng 23/11/2026, người hàng xóm sang rủ bà Đỗ Thị Tần (72 tuổi) đi tập dưỡng sinh thì thấy bà nằm dưới cầu ao sau nhà. Đôi dép còn trên bậc gạch. Chiếc đài trong buồng vẫn đang bật.
>
> Đúng 08:00 hôm đó, gia đình định họp bàn bán đất. Cả nhà nói bà ra ao rửa chân rồi trượt ngã. Ai cũng kể được tối qua mình ở đâu.
>
> Trước khi ký vào hai chữ "tai nạn", hãy trả lời: **đêm ấy bà Tần có thật sự ở ngoài cầu ao một mình?**

## A3. Bảng nhân vật [PUBLIC]

| ID | Họ tên | Tuổi | Vai trò | SĐT | appearance |
|---|---|---|---|---|---|
| NV01 | Đỗ Thị Tần | 72 | Nạn nhân, chủ nhà | 0900 000 001 | Cao 1m50, gầy, lưng hơi còng; mặt nhỏ, nhiều nếp nhăn; tóc bạc vấn khăn đen; răng nhuộm đen, nốt ruồi cằm. **Áo len tím cổ tim, quần vải nâu gụ cạp chun, dép nhựa nâu.** |
| NV02 | Nguyễn Thị Liên | 40 | Con dâu trưởng, làm ruộng và nấu cỗ thuê | 0900 000 002 | Cao 1m56, chắc người; mặt tròn, da rám; tóc dài kẹp thấp; vết bỏng nhỏ mu bàn tay phải. **Áo len màu be cổ tròn, quần vải nâu gụ cạp chun cài kim băng to móc chìa tủ thuốc, dép tổ ong vàng.** |
| NV03 | Trần Văn Dũng | 48 | Con trưởng, chồng Liên, thợ xây | 0900 000 003 | Cao 1m68, vạm vỡ; mặt vuông; đầu đinh hoa râm; sẹo ở lông mày trái. **Áo gió xám, quần kaki xanh rêu, dép quai hậu đen.** |
| NV04 | Trần Thị Hoa | 38 (sinh 05/03/1988) | Con gái, bán hàng online, lấy chồng xa | 0900 000 004 | Cao 1m60, mảnh; mặt trái xoan; tóc ngang vai nhuộm nâu; kính gọng mảnh. **Áo len tím mận, quần jeans xanh, dép bông xám.** |
| NV05 | Trần Văn Khang | 32 | Con út, công nhân ở Bắc Ninh | 0900 000 005 | Cao 1m72, gầy; mặt dài, râu lún phún; tóc rẽ ngôi; khuyên tai trái. **Áo gió xám giống anh Dũng, quần jeans đen, giày thể thao trắng.** |
| NV06 | Lê Bảo An (bé Bi) | 8 | Con gái Hoa, cháu ngoại | không có máy | Cao 1m22, nhỏ; mặt bầu; tóc buộc hai bên; thiếu một răng cửa. **Bộ nỉ hồng, tất trắng.** |
| NV07 | Phạm Thị Nhài | 70 | Hàng xóm, bạn thân của bà | 0900 000 007 | Cao 1m48, đậm; mặt vuông, má hồng; tóc muối tiêu búi; kính lão đeo dây. **Áo khoác chần bông xanh than, quần đen, khăn mỏ quạ.** |

```json
{
  "id": "EV001",
  "mau": "mau-giay-to-co-quan",
  "data": {
    "pages": [
      [
        {
          "t": "letterhead",
          "left": [
            "CƠ QUAN CSĐT CÔNG AN TỈNH NINH BÌNH",
            "PHÒNG KỸ THUẬT HÌNH SỰ",
            "Số: 27/BB-KN"
          ],
          "date": "Vân Lãng, ngày 23/11/2026"
        },
        {
          "t": "title",
          "text": "BIÊN BẢN KHÁM NGHIỆM SƠ BỘ",
          "sub": "Hiện trường và tử thi · Từ 06:00 đến 06:30 ngày 23/11/2026"
        },
        {
          "t": "h",
          "text": "1. Người chết"
        },
        {
          "t": "table",
          "rows": [
            [
              "Hạng mục",
              "Ghi nhận"
            ],
            [
              "Họ tên",
              "Đỗ Thị Tần, sinh năm 1954 (72 tuổi)"
            ],
            [
              "Nghề nghiệp, quan hệ",
              "Làm ruộng, đã nghỉ; chủ nhà, mẹ của Trần Văn Dũng, Trần Thị Hoa, Trần Văn Khang"
            ],
            [
              "Số điện thoại",
              "0900 000 001"
            ],
            [
              "Người phát hiện",
              "Bà Phạm Thị Nhài, hàng xóm, lúc 05:15"
            ],
            [
              "Vị trí",
              "Dưới nước, sát chân cầu ao sau nhà"
            ]
          ]
        },
        {
          "t": "h",
          "text": "2. Trang phục và dấu vết trên thân thể"
        },
        {
          "t": "table",
          "rows": [
            [
              "Hạng mục",
              "Ghi nhận"
            ],
            [
              "Trang phục",
              "Áo len tím cổ tim; quần vải nâu gụ cạp chun; chân không"
            ],
            [
              "Vùng đầu",
              "Một vết tụ máu, rách da vùng chẩm"
            ],
            [
              "Cổ tay trái",
              "Đám bầm tím mặt trong và mặt ngoài cổ tay"
            ],
            [
              "Đường thở",
              "Có bọt, lẫn nước và cánh bèo"
            ],
            [
              "Thời gian tử vong",
              "Chờ kết luận giám định"
            ]
          ]
        },
        {
          "t": "h",
          "text": "3. Hiện trường và đồ vật"
        },
        {
          "t": "table",
          "rows": [
            [
              "Hạng mục",
              "Ghi nhận"
            ],
            [
              "Cầu ao",
              "Bậc gạch ướt sương; trên bậc còn đôi dép nhựa nâu"
            ],
            [
              "Bờ ao",
              "Kè đắp đất đỏ, mặt kè có rắc trấu; mặt ao phủ bèo tấm"
            ],
            [
              "Đài trong buồng",
              "Đang bật; cần gạt ở nấc FM; khe cắm có thẻ nhớ"
            ],
            [
              "Thẻ nhớ trong đài",
              "Kiểm tra nhanh: toàn bộ tệp âm thanh là các vở và trích đoạn chèo"
            ]
          ]
        },
        {
          "t": "h",
          "text": "4. Ghi nhận khác"
        },
        {
          "t": "p",
          "text": "Trong lúc khám nghiệm, anh Trần Văn Khang, sinh năm 1994 (32 tuổi), công nhân, con út của bà Tần, SĐT 0900 000 005, từ ngoài về đến nhà. Đôi giày thể thao trắng anh đang đi có bùn đất màu đỏ đã khô bám ở đế và mũi giày."
        },
        {
          "t": "p",
          "text": "Gia đình trình bày nghi bà cụ ra ao rửa chân rồi trượt ngã. Cơ quan điều tra chưa kết luận về nguyên nhân và hoàn cảnh tử vong."
        },
        {
          "t": "sign",
          "who": [
            "Cán bộ khám nghiệm: Giám định viên Đinh Thị Mai",
            "Chủ trì: Điều tra viên Lê Quốc Thắng"
          ]
        }
      ]
    ]
  }
}
```

```json
{
  "id": "EV002",
  "mau": "mau-anh-hien-truong",
  "data": {
    "title": "Ảnh hiện trường · Cầu ao sau nhà",
    "src": "images/case-002-con-cua-me_EV002_01.png",
    "time": "23/11/2026 06:05",
    "tags": [
      {
        "n": 1,
        "x": 44,
        "y": 58,
        "label": "Đôi dép nhựa nâu trên bậc gạch, hai chiếc đặt sát nhau, mũi cùng hướng"
      },
      {
        "n": 2,
        "x": 68,
        "y": 72,
        "label": "Mép kè đắp đất đỏ, trên mặt có rắc trấu"
      },
      {
        "n": 3,
        "x": 17,
        "y": 22,
        "label": "Vệt lốp xe máy trên nền đất phía lối vườn"
      },
      {
        "n": 4,
        "x": 27,
        "y": 64,
        "label": "Gáo nhựa và mẩu xà phòng giặt để ở góc bậc"
      }
    ]
  }
}
```

```json
{
  "id": "EV003",
  "mau": "mau-so-do-mat-bang",
  "data": {
    "pages": [
      [
        {
          "t": "title",
          "text": "SƠ ĐỒ MẶT BẰNG NHÀ BÀ ĐỖ THỊ TẦN",
          "sub": "Vẽ không theo tỷ lệ · Lập ngày 23/11/2026"
        },
        {
          "t": "p",
          "text": "Hướng nhìn từ ngõ vào: cổng chính → sân gạch → nhà chính. Bếp nằm bên trái sân. Phía sau nhà là vườn và ao."
        },
        {
          "t": "table",
          "rows": [
            [
              "Khu vực",
              "Vị trí",
              "Ghi chú"
            ],
            [
              "Nhà ngoài",
              "Gian giữa nhà chính, cửa mở ra sân",
              "Nơi tiếp khách, ăn cơm"
            ],
            [
              "Buồng bà Tần",
              "Đầu hồi bên phải nhà chính",
              "Có giường, tủ, cơi trầu, đài; cửa sổ trông ra phía sau"
            ],
            [
              "Buồng vợ chồng anh Dũng",
              "Đầu hồi bên trái nhà chính",
              "Có hòm gỗ đựng quần áo"
            ],
            [
              "Buồng sau",
              "Sau gian giữa",
              "Chỗ ngủ của mẹ con chị Hoa"
            ],
            [
              "Bếp",
              "Bên trái sân",
              "Có cửa sau thông ra vườn"
            ],
            [
              "Dây phơi",
              "Sau bếp",
              "Nhìn thấy được từ góc sân"
            ],
            [
              "Cầu ao",
              "Cuối vườn, sau buồng bà Tần",
              "Bậc gạch xuống nước, hai bên kè đất"
            ],
            [
              "Lối vườn",
              "Từ sau nhà qua vườn ra cổng vườn",
              "Cổng vườn thông ra đường đê"
            ],
            [
              "Nhà bà Nhài",
              "Sát bên phải, cách một bức tường",
              "Giáp buồng và vườn nhà bà Tần"
            ],
            [
              "Camera",
              "Cửa hàng tạp hóa đầu ngõ",
              "Quay đoạn đầu ngõ nối ra đường đê"
            ],
            [
              "Gò Son",
              "Phía bên kia đường đê",
              "Khu mộ của thôn, có mộ ông nhà"
            ]
          ]
        },
        {
          "t": "p",
          "text": "Đi từ nhà ra cầu ao, hoặc từ cầu ao ra cổng vườn rồi lên đường đê, không đi qua tầm quay của camera đầu ngõ."
        }
      ]
    ]
  }
}
```

```json
{
  "id": "EV004",
  "mau": "mau-bien-ban-loi-khai",
  "data": {
    "agency": [
      "CÔNG AN TỈNH NINH BÌNH",
      "CÔNG AN XÃ VÂN LÃNG"
    ],
    "no": "BB-LK-02/VL",
    "title": "BIÊN BẢN GHI LỜI KHAI",
    "sub": "Trần trình của con dâu nạn nhân · Lần 1",
    "start": "07:40 ngày 23/11/2026",
    "place": "Gian nhà ngoài · Nhà bà Đỗ Thị Tần",
    "officer": "Điều tra viên Lê Quốc Thắng",
    "person": {
      "code": "NV02",
      "name": "Nguyễn Thị Liên",
      "born": "1986 (40 tuổi)",
      "job": "Làm ruộng, nhận nấu cỗ thuê",
      "address": "Thôn Đông Trại, xã Vân Lãng, tỉnh Ninh Bình",
      "role": "Con dâu trưởng của nạn nhân, sống cùng nhà · SĐT: 0900 000 002"
    },
    "opening": "Tôi xin khai đúng những gì tôi biết. Đêm qua tôi không chợp mắt được mấy, có gì lộn xộn mong cán bộ hỏi lại.",
    "pages": [
      [
        {
          "q": "Tối qua gia đình ăn uống, sinh hoạt thế nào?",
          "a": "Bảy giờ cả nhà ăn cơm ở nhà ngoài. Cơm tôi nấu. Xong bữa thì mẹ với chú Khang nói chuyện đất cát, to tiếng lắm. Chú ấy nói một câu tôi đứng ngoài sân nghe còn lạnh cả người, xin phép tôi không nhắc lại, người nhà với nhau."
        },
        {
          "q": "Sau đó chị làm gì?",
          "a": "Chú Khang phóng xe đi rồi tôi dọn mâm. Chín giờ mười lăm tôi mang thuốc vào buồng cho mẹ, đấy là việc tối nào tôi cũng làm, chẳng ai phải nhắc. Xong tôi xuống bếp."
        },
        {
          "q": "Chị ở bếp đến mấy giờ?",
          "a": "Tôi ninh nồi xương cho đám cỗ người ta đặt, từ chín rưỡi kém đến tận mười rưỡi mới bắc xuống. Lửa củi, bỏ đi là trào với khê ngay."
        }
      ],
      [
        {
          "q": "Chị có biết bà cụ ra ao lúc nào không?",
          "a": "Không. Sau bữa cơm tôi không ra phía cầu ao. Mẹ có thói quen rửa chân trước khi đi nằm, tôi dặn mãi là tối thì múc nước vào mà rửa, cụ có nghe đâu."
        },
        {
          "q": "Lần cuối chị biết bà còn thức là khi nào?",
          "a": "Mười giờ đài lên, anh Dũng ở nhà ngoài bảo mẹ còn thức. Thế là tôi yên bụng, cứ ngồi canh nồi."
        },
        {
          "q": "Tối qua chị có giặt giũ gì không?",
          "a": "Quần áo tôi giặt phơi xong từ trước bữa cơm. Tối còn bụng dạ nào mà giặt."
        },
        {
          "q": "Những người khác trong nhà ở đâu?",
          "a": "Cô Hoa bảo mệt, vào buồng sau nằm với con bé. Nhà tôi thì ở trên nhà ngoài. Chú út đi từ lúc cãi nhau, sáng nay mới thấy mặt."
        }
      ]
    ],
    "closing": "Tôi đã nghe đọc lại, đúng như tôi nói. Tôi chỉ xin cán bộ làm nhanh cho mẹ tôi được mồ yên mả đẹp."
  }
}
```

```json
{
  "id": "EV005",
  "mau": "mau-bien-ban-loi-khai",
  "data": {
    "agency": [
      "CÔNG AN TỈNH NINH BÌNH",
      "CÔNG AN XÃ VÂN LÃNG"
    ],
    "no": "BB-LK-03/VL",
    "title": "BIÊN BẢN GHI LỜI KHAI",
    "sub": "Trình bày của con trai trưởng nạn nhân · Lần 1",
    "start": "08:30 ngày 23/11/2026",
    "place": "Gian nhà ngoài · Nhà bà Đỗ Thị Tần",
    "officer": "Điều tra viên Lê Quốc Thắng",
    "person": {
      "code": "NV03",
      "name": "Trần Văn Dũng",
      "born": "1978 (48 tuổi)",
      "job": "Thợ xây",
      "address": "Thôn Đông Trại, xã Vân Lãng, tỉnh Ninh Bình",
      "role": "Con trưởng của nạn nhân, chồng chị Nguyễn Thị Liên · SĐT: 0900 000 003"
    },
    "opening": "Cán bộ cứ hỏi. Nhà đang bối rối, tôi là anh cả còn phải lo hậu sự, hỏi gọn cho tôi.",
    "pages": [
      [
        {
          "q": "Tối qua anh ở đâu?",
          "a": "Tôi ở nhà ngoài cả tối. Đi trát cả ngày, ăn xong là rã người, pha ấm chè ngồi đấy thôi."
        },
        {
          "q": "Vợ anh ở đâu trong thời gian đó?",
          "a": "Nhà tôi ở dưới bếp ninh xương. Mùi xương thơm lên tận trên này. Đến chừng mười giờ đài bên buồng mẹ kêu, tôi có nói một câu là mẹ còn thức."
        },
        {
          "q": "Anh có thấy chú Khang đi không?",
          "a": "Thấy. Nó dắt xe phóng ra ngõ, gọi cũng không quay đầu. Tính nó thế, nóng lên là đi."
        }
      ],
      [
        {
          "q": "Bờ ao đất còn mới, gia đình vừa sửa à?",
          "a": "Tháng trước tôi gọi một xe đất đỏ. Nửa đổ kè ao, nửa còn lại tôi thuê công nông chở lên Gò Son đắp lại mộ cho ông cụ. Mưa xuống là nhão, đi đâu cũng dính."
        },
        {
          "q": "Sáng nay nhà định bàn việc gì?",
          "a": "Bàn chuyện bán đất. Hẹn tám giờ. Mẹ chưa quyết, anh em mỗi người một ý."
        },
        {
          "q": "Đã có ai đặt tiền mua chưa?",
          "a": "Người hỏi thì có. Còn chuyện đất chưa ai đưa tôi đồng nào. Đất của mẹ, mẹ chưa ký thì ai dám."
        },
        {
          "q": "Bà cụ đi lại ban đêm thế nào?",
          "a": "Lưng còng rồi nhưng đi vẫn được. Trăng sáng thế cụ chả cần đèn."
        }
      ]
    ],
    "closing": "Đúng như tôi khai. Tôi ký để còn đi báo họ hàng."
  }
}
```

```json
{
  "id": "EV006",
  "mau": "mau-bien-ban-loi-khai",
  "data": {
    "agency": [
      "CÔNG AN TỈNH NINH BÌNH",
      "CÔNG AN XÃ VÂN LÃNG"
    ],
    "no": "BB-LK-04/VL",
    "title": "BIÊN BẢN GHI LỜI KHAI",
    "sub": "Trình bày của con gái nạn nhân · Lần 1",
    "start": "09:15 ngày 23/11/2026",
    "place": "Gian nhà ngoài · Nhà bà Đỗ Thị Tần",
    "officer": "Điều tra viên Lê Quốc Thắng",
    "person": {
      "code": "NV04",
      "name": "Trần Thị Hoa",
      "born": "05/03/1988 (38 tuổi)",
      "job": "Bán hàng online",
      "address": "Lấy chồng xa, đang đưa con về nhà mẹ đẻ tại thôn Đông Trại",
      "role": "Con gái của nạn nhân · SĐT: 0900 000 004"
    },
    "opening": "Em… tôi xin lỗi, tôi khóc từ sáng. Tôi sẽ cố nói cho rõ.",
    "pages": [
      [
        {
          "q": "Tối qua sau bữa cơm chị làm gì?",
          "a": "Tôi cho cháu đi rửa ráy rồi vào buồng sau. Tôi nằm với cháu đến hơn mười giờ. Con bé lạ nhà, không có mẹ là nó không chịu ngủ."
        },
        {
          "q": "Chị có vào buồng bà cụ không?",
          "a": "Tối ấy tôi không vào buồng mẹ. Giá mà tôi vào thì có khi…"
        },
        {
          "q": "Sau mười giờ chị có ra ngoài không?",
          "a": "Có. Trăng đẹp quá, tôi ra sân chụp một tấm định đăng lên trang bán hàng. Ảnh còn trong máy, máy ghi mười giờ mười lăm, tôi gửi cán bộ luôn."
        }
      ],
      [
        {
          "q": "Trong nhà có cái đài của bà cụ, chị biết gì về nó?",
          "a": "Đài ấy chú Khang mua. Hồi chiều chị Liên bê xuống bếp, tôi ngồi nhặt rau ngay cạnh, được nghe ké mấy đoạn cải lương."
        },
        {
          "q": "Trong nhà ai hay dọn dẹp, sắp xếp đồ?",
          "a": "Chị Liên gọn gàng. Anh Dũng thì khỏi nói, đi bộ đội về cái gì cũng xếp ngay, cái điếu cày cũng phải đúng góc."
        },
        {
          "q": "Lúc chú Khang đi, chị có để ý chú ấy mặc gì không?",
          "a": "Cái áo gió xám. Tết tôi mua hai cái y hệt nhau cho hai ông anh em, giờ treo lẫn lộn, mẹ cứ mắng suốt."
        },
        {
          "q": "Gần đây bà cụ có nói gì về tài sản không?",
          "a": "Mẹ chỉ bảo mẹ tính cả rồi. Tôi đi lấy chồng, nói nhiều người ta bảo về tranh phần."
        }
      ]
    ],
    "closing": "Tôi đã đọc lại và ký. Cháu nhà tôi còn bé, có hỏi gì cháu xin cho tôi ngồi cạnh."
  }
}
```

```json
{
  "id": "EV007",
  "mau": "mau-bien-ban-loi-khai",
  "data": {
    "agency": [
      "CÔNG AN TỈNH NINH BÌNH",
      "CÔNG AN XÃ VÂN LÃNG"
    ],
    "no": "BB-LK-05/VL",
    "title": "BIÊN BẢN GHI LỜI KHAI",
    "sub": "Trình bày của con trai út nạn nhân · Lần 1",
    "start": "10:00 ngày 23/11/2026",
    "place": "Gian nhà ngoài · Nhà bà Đỗ Thị Tần",
    "officer": "Điều tra viên Lê Quốc Thắng",
    "person": {
      "code": "NV05",
      "name": "Trần Văn Khang",
      "born": "1994 (32 tuổi)",
      "job": "Công nhân tại Bắc Ninh",
      "address": "Trọ tại Bắc Ninh; quê thôn Đông Trại, xã Vân Lãng",
      "role": "Con trai út của nạn nhân · SĐT: 0900 000 005"
    },
    "opening": "Hỏi gì thì hỏi. Mẹ tôi mất rồi.",
    "pages": [
      [
        {
          "q": "Tối qua anh và bà cụ nói chuyện gì?",
          "a": "Chuyện đất. Tối đó mẹ con tôi chỉ nói chuyện nhẹ nhàng. Mỗi người một ý thôi."
        },
        {
          "q": "Rời nhà xong anh đi đâu?",
          "a": "Tôi đi thẳng sang nhà bạn, không quay lại. Ngủ luôn bên đấy. Sáng nghe tin mới về."
        },
        {
          "q": "Giày anh dính bùn đỏ, ở đâu ra?",
          "a": "Bùn trên giày là mới dính sáng nay. Lúc chạy vào, người đông, giẫm cả lên bờ."
        }
      ],
      [
        {
          "q": "Bà cụ thường ra ao thế nào?",
          "a": "Tối nào cũng ra khoắng chân. Mẹ tôi đi dép kiểu gì ấy, đến nơi là đá mỗi nơi một chiếc. Tôi nhặt hộ từ bé, nói mãi không chừa."
        },
        {
          "q": "Cái đài trong buồng bà cụ dùng thế nào?",
          "a": "Tôi mua, tôi nạp chèo vào thẻ cho mẹ. Mẹ chỉ biết bật, tắt, vặn to vặn nhỏ. Cái nút gạt sang đài thì mẹ không biết gạt, cũng chẳng bao giờ đụng."
        },
        {
          "q": "Anh còn gì muốn nói không?",
          "a": "Không. Đất cát giờ tôi chẳng thiết. Các anh chị muốn làm gì thì làm."
        }
      ]
    ],
    "closing": "Tôi ký. Xong rồi cho tôi vào với mẹ."
  }
}
```

```json
{
  "id": "EV008",
  "mau": "mau-bien-ban-loi-khai",
  "data": {
    "agency": [
      "CÔNG AN TỈNH NINH BÌNH",
      "CÔNG AN XÃ VÂN LÃNG"
    ],
    "no": "BB-LK-01/VL",
    "title": "BIÊN BẢN GHI LỜI KHAI",
    "sub": "Trình bày của người phát hiện sự việc · Lần 1",
    "start": "07:00 ngày 23/11/2026",
    "place": "Hiên nhà bà Phạm Thị Nhài",
    "officer": "Điều tra viên Lê Quốc Thắng",
    "person": {
      "code": "NV07",
      "name": "Phạm Thị Nhài",
      "born": "1956 (70 tuổi)",
      "job": "Làm ruộng, đã nghỉ",
      "address": "Thôn Đông Trại, xã Vân Lãng, tỉnh Ninh Bình",
      "role": "Hàng xóm sát vách, bạn thân của nạn nhân · SĐT: 0900 000 007"
    },
    "opening": "Khổ thân bà ấy. Tôi già rồi, nhớ đâu nói đấy, anh đừng cười.",
    "pages": [
      [
        {
          "q": "Bà phát hiện bà Tần lúc nào?",
          "a": "Năm giờ mười lăm. Tôi khoác cái áo bông, sang rủ đi dưỡng sinh. Gọi không thưa, tôi vòng ra sau thì thấy dép bà ấy trên bậc, người thì ở dưới nước. Tôi hét khản cả cổ."
        },
        {
          "q": "Tối qua bà có sang bên ấy không?",
          "a": "Bảy giờ tôi sang xin bát mắm. Cả nhà đang ăn. Con Liên đứng dậy múc cho tôi, nó mặc cái quần nâu, tôi còn trêu hai mẹ con hai cái cùng súc vải. Súc ấy bà Tần mua ngoài chợ trên, cắt khéo lắm cũng chỉ được hai cái, mẹ một, con một."
        },
        {
          "q": "Bà có nghe thấy gì bất thường không?",
          "a": "Tám giờ hơn thằng Khang nó quát mẹ. Nó nói câu độc lắm, tôi ở bên này đang têm trầu mà rơi cả dao. Cãi đến chín giờ kém mười lăm mới im."
        }
      ],
      [
        {
          "q": "Sau đó bà còn nghe gì nữa?",
          "a": "Tôi nằm sớm mà không ngủ được. Đúng mười giờ đài bên ấy báo giờ, xong đến cải lương. Tôi nghe được một đoạn thì thiếp đi."
        },
        {
          "q": "Bà Tần với con cái trong nhà thế nào?",
          "a": "Bà ấy hay bảo tôi: cái số tôi thế mà được, đẻ một đứa, rước một đứa, hai đứa con gái. Con Liên nó ít mồm, nhưng cơm cháo thuốc thang một tay nó."
        },
        {
          "q": "Bà cụ có thói quen gì đáng chú ý?",
          "a": "Bà ấy với tôi mê chèo từ thời con gái. Cải lương bà ấy kêu rên rỉ nhức đầu, hễ nghe là tắt."
        },
        {
          "q": "Còn chuyện gì bà muốn kể thêm không?",
          "a": "Chả có gì. Nhà ấy được con Liên chịu khó, đi đâu thấy dép vứt chỏng chơ là cúi xuống xếp, dép tôi sang chơi nó cũng xếp. Đêm qua trăng sáng thế mà tôi có ngó sang đâu, tường nó che."
        }
      ]
    ],
    "closing": "Cán bộ đọc lại tôi nghe rồi, đúng thế. Tôi điểm chỉ cũng được, ký thì tay đang run."
  }
}
```

```json
{
  "id": "EV009",
  "mau": "mau-bien-ban-loi-khai",
  "data": {
    "agency": [
      "CÔNG AN TỈNH NINH BÌNH",
      "CÔNG AN XÃ VÂN LÃNG"
    ],
    "no": "BB-LK-06/VL",
    "title": "BIÊN BẢN GHI LỜI KHAI",
    "sub": "Lời trình bày của trẻ em · Có người giám hộ",
    "start": "10:45 ngày 23/11/2026",
    "place": "Buồng sau · Nhà bà Đỗ Thị Tần",
    "officer": "Cán bộ Vũ Thị Hạnh",
    "person": {
      "code": "NV06",
      "name": "Lê Bảo An",
      "born": "2018 (8 tuổi)",
      "job": "Học sinh",
      "address": "Đang theo mẹ về ở nhà bà ngoại tại thôn Đông Trại",
      "role": "Cháu ngoại của nạn nhân, gọi ở nhà là bé Bi · Người giám hộ: mẹ Trần Thị Hoa, SĐT 0900 000 004"
    },
    "opening": "Cán bộ giải thích bằng lời dễ hiểu; mẹ cháu ngồi cạnh trong suốt buổi nói chuyện. Cháu được nghỉ bất cứ lúc nào muốn.",
    "pages": [
      [
        {
          "q": "Tối qua con ngủ có ngon không?",
          "a": "Con chưa ngủ. Con đắp chăn giả vờ ạ."
        },
        {
          "q": "Lúc con nằm thì mẹ ở đâu?",
          "a": "Mẹ không nằm cạnh con. Con sờ sang không thấy, con sợ nên con không dám dậy."
        },
        {
          "q": "Con có nghe thấy gì không?",
          "a": "Con nghe bà ở ngoài ao. Bà bảo: “Con chưa đọc hết.” Bà nói to hơn mọi khi."
        },
        {
          "q": "Con biết bà nói với ai không?",
          "a": "Con không biết. Người kia nói bé lắm. Bà xưng con thì là bác với mẹ với cậu, ai bà cũng gọi là con."
        }
      ],
      [
        {
          "q": "Lúc đó đài của bà có đang hát không?",
          "a": "Chưa ạ. Lâu lâu sau mới có đài hát."
        },
        {
          "q": "Con hay ngồi chơi với bà không?",
          "a": "Có ạ. Bà cài kim băng ở cạp quần để giữ tiền cho con ăn quà. Bác Liên cũng hay cài, cái của bác có chìa khóa tủ thuốc, đi kêu leng keng."
        },
        {
          "q": "Con còn nhớ gì nữa không?",
          "a": "Con nhớ con mèo nhà bà Nhài kêu. Con muốn đi uống nước ạ."
        }
      ]
    ],
    "closing": "Buổi trò chuyện dừng theo đề nghị của cháu. Người giám hộ đã nghe đọc lại và ký thay."
  }
}
```

```json
{
  "id": "EV010",
  "mau": "mau-camera-giam-sat",
  "data": {
    "app": "Camera cửa hàng tạp hóa đầu ngõ · Đầu ghi DVR",
    "blocks": [
      {
        "t": "frame",
        "cam": "CAM 01 · Đầu ngõ",
        "time": "22/11/2026 20:52",
        "src": "images/case-002-con-cua-me_EV010_01.png",
        "corner": "Xe máy từ trong ngõ phóng ra; người lái mặc áo gió xám, quần sẫm màu, giày trắng."
      },
      {
        "t": "frame",
        "cam": "CAM 01 · Đầu ngõ",
        "time": "22/11/2026 21:34",
        "src": "images/case-002-con-cua-me_EV010_02.png",
        "corner": "Xe máy chở hai người đàn ông đi về phía đường đê; người ngồi sau mặc áo gió xám, quần màu rêu, dép quai hậu."
      },
      {
        "t": "frame",
        "cam": "CAM 01 · Đầu ngõ",
        "time": "22/11/2026 22:27",
        "src": "images/case-002-con-cua-me_EV010_03.png",
        "corner": "Một người đàn ông mặc áo gió xám đi bộ vào ngõ; nửa thân dưới khuất sau chồng két nước ngọt."
      },
      {
        "t": "frame",
        "cam": "CAM 01 · Đầu ngõ",
        "time": "22/11/2026 22:36",
        "src": "images/case-002-con-cua-me_EV010_04.png",
        "corner": "Người đàn ông mặt dài, tóc rẽ ngôi, đeo khuyên tai trái, áo gió xám, giày trắng dừng dưới đèn."
      },
      {
        "t": "log",
        "title": "Bảng mốc chuyển động",
        "rows": [
          [
            "20:14:09",
            "Phụ nữ đi bộ vào cửa hàng, cầm chai",
            "Rời đi sau 3 phút"
          ],
          [
            "20:41:30",
            "Hai trẻ em đi một xe đạp qua ngõ",
            "Hướng vào trong"
          ],
          [
            "20:52:17",
            "Xe máy, một người, áo gió xám, giày trắng",
            "Ra khỏi ngõ, đi nhanh"
          ],
          [
            "21:12:44",
            "Xe máy chở hai sọt rau",
            "Đi ngang đường đê"
          ],
          [
            "21:34:05",
            "Xe máy, hai người đàn ông",
            "Ra đường đê"
          ],
          [
            "21:58:21",
            "Người mặc áo mưa mỏng dắt chó",
            "Đi ngang, không vào ngõ"
          ],
          [
            "22:06:50",
            "Chủ quán kéo nửa cửa sắt",
            "Đèn hiên vẫn bật"
          ],
          [
            "22:27:13",
            "Một người đi bộ, áo gió xám",
            "Vào ngõ"
          ],
          [
            "22:36:02",
            "Một người đi bộ, áo gió xám, giày trắng",
            "Đến đầu ngõ, đứng lại"
          ],
          [
            "22:38:40",
            "Người lúc 22:36 quay lưng",
            "Đi ra, không vào sâu trong ngõ"
          ]
        ],
        "note": "Camera không ghi âm, chỉ quay đoạn đầu ngõ. Đồng hồ đầu ghi khớp giờ điện thoại lúc trích xuất."
      }
    ]
  }
}
```

```json
{
  "id": "EV011",
  "mau": "mau-anh-hien-truong",
  "data": {
    "title": "Ảnh trăng trong máy chị Trần Thị Hoa · Chị tự nộp",
    "src": "images/case-002-con-cua-me_EV011_01.png",
    "time": "22/11/2026 22:15",
    "tags": [
      {
        "n": 1,
        "x": 52,
        "y": 16,
        "label": "Trăng gần tròn trên ngọn cau"
      },
      {
        "n": 2,
        "x": 19,
        "y": 61,
        "label": "Quần vải nâu trên dây phơi sau bếp, cạp chun cài một kim băng to"
      },
      {
        "n": 3,
        "x": 81,
        "y": 48,
        "label": "Ô cửa đầu hồi phía buồng cụ còn sáng đèn"
      },
      {
        "n": 4,
        "x": 33,
        "y": 57,
        "label": "Đôi tất trắng trẻ con kẹp ở cùng dây"
      }
    ]
  }
}
```

### Câu hỏi Stage 0

### Stage 0 · Đôi dép trên bậc gạch

leadIn: Cả nhà đều gọi đây là tai nạn. Trước hết, hãy xem những thứ để lại có đúng nếp của bà cụ không.

**t0-1** · choice · Nhận định nào đứng vững trước hiện trường và thói quen của bà?
- `truot-chan`: Bà trượt chân khi đang rửa chân một mình.
- `dong-do`: Có người đã chạm vào đồ của bà sau khi gặp nạn.
- `duoi-theo`: Bà ngã trong lúc đuổi theo người vừa cãi mình.
- `nghe-cheo`: Bà mở đài nghe chèo xong mới đi ra cầu ao.

**t0-2** · confront · Anh Khang khai chưa đúng ở đâu? Chọn tài liệu bác từng câu.
- “Tối đó mẹ con tôi chỉ nói chuyện nhẹ nhàng.” (nguồn: EV007 · Lời khai của Trần Văn Khang)
- “Tôi đi thẳng sang nhà bạn, không quay lại.” (nguồn: EV007 · Lời khai của Trần Văn Khang)
- “Bùn trên giày là mới dính sáng nay.” (nguồn: EV007 · Lời khai của Trần Văn Khang)


---

## GÓI STAGE 1 (Dán vào lệnh mở Stage tiếp `p2b2`)

**outro Stage 0:** Có người đã động vào đồ của bà, còn anh Khang đã quay về ngõ đêm đó.

**leadIn Stage 1:** Một tờ giấy nằm trong cơi trầu và ba chiếc điện thoại vừa được trích xuất. Ai còn điều chưa nói?

```json
{
  "id": "EV012",
  "mau": "mau-thu-tay-so-ghi-chep",
  "data": {
    "pages": [
      {
        "paper": "ruled",
        "ink": "#1c2b45",
        "blocks": [
          {
            "t": "dt",
            "text": "1"
          },
          {
            "t": "text",
            "text": "Các con,"
          },
          {
            "t": "text",
            "text": "Mẹ già rồi, đêm nằm hay nghĩ. Mẹ viết ra đây, mai kia khỏi người nọ bảo mẹ nói thế này, người kia bảo mẹ nói thế khác."
          },
          {
            "t": "text",
            "text": "Cái nhà ba gian với đất thổ cư, mẹ để cho thằng Khang. Nó chưa có chỗ chui ra chui vào. Nhà để thờ bố chúng mày, không được bán."
          },
          {
            "t": "text",
            "text": "Thằng Dũng là anh, có tay nghề, đừng tị với em. Cái Hoa đi xa, giỗ bố nhớ về."
          },
          {
            "t": "i",
            "text": "Giấy tờ mẹ cất trong tráp. Số tráp là ngày mẹ có thêm đứa con gái."
          },
          {
            "t": "text",
            "text": "Còn mảnh vườn sau với cuốn sổ tiết kiệm, mẹ"
          }
        ]
      }
    ]
  }
}
```

```json
{
  "id": "EV013",
  "mau": "mau-tin-nhan-chat",
  "data": {
    "chat": {
      "title": "Zalo · Ngân",
      "sub": "Trích xuất từ điện thoại Trần Văn Khang (0900 000 005)",
      "me": "Trần Văn Khang",
      "clock": "10:20",
      "battery": "31%",
      "blocks": [
        {
          "t": "day",
          "text": "Chủ Nhật, 22/11/2026"
        },
        {
          "t": "msg",
          "from": "them",
          "text": "Anh về đến nhà chưa? Nói với mẹ chuyện kia chưa",
          "time": "18:12"
        },
        {
          "t": "msg",
          "from": "me",
          "text": "Rồi. Chưa nói. Ăn cơm xong đã",
          "time": "18:30"
        },
        {
          "t": "msg",
          "from": "them",
          "text": "Anh định giấu vụ công ty cắt hợp đồng đến bao giờ",
          "time": "18:31"
        },
        {
          "t": "msg",
          "from": "me",
          "text": "Đừng nhắc. Cả nhà tưởng anh xin nghỉ phép",
          "time": "18:33",
          "st": "Đã xem"
        },
        {
          "t": "msg",
          "from": "me",
          "text": "Hỏng rồi em",
          "time": "21:09"
        },
        {
          "t": "msg",
          "from": "me",
          "text": "Anh bảo bán đất chia cho anh một ít làm vốn. Mẹ bảo không",
          "time": "21:10"
        },
        {
          "t": "msg",
          "from": "me",
          "text": "Anh điên lên. Anh bảo mẹ giữ đất để mang theo xuống lỗ à",
          "time": "21:11"
        },
        {
          "t": "msg",
          "from": "them",
          "text": "Trời ơi Khang",
          "time": "21:13"
        },
        {
          "t": "msg",
          "from": "them",
          "text": "Anh nói thế mà nói được à. Quay lại xin lỗi mẹ đi",
          "time": "21:14"
        },
        {
          "t": "msg",
          "from": "me",
          "text": "Mặt mũi nào",
          "time": "21:20",
          "st": "Đã xem"
        },
        {
          "t": "msg",
          "from": "them",
          "text": "Thế giờ anh ở đâu",
          "time": "21:38"
        },
        {
          "t": "msg",
          "from": "me",
          "text": "đang ngồi với bố",
          "time": "21:41",
          "st": "Đã xem"
        },
        {
          "t": "msg",
          "from": "them",
          "text": "Ừ. Ngồi cho nguội đi. Lạnh thì mặc áo vào",
          "time": "21:44"
        },
        {
          "t": "msg",
          "from": "me",
          "text": "đèn phòng mẹ còn sáng, đài đang hát",
          "time": "22:38"
        },
        {
          "t": "msg",
          "from": "them",
          "text": "Thì vào đi anh",
          "time": "22:39"
        },
        {
          "t": "msg",
          "from": "me",
          "text": "Thôi. Mẹ đang nghe đài, vào lại cãi. Mai tính",
          "time": "22:41",
          "st": "Đã xem"
        }
      ]
    }
  }
}
```

```json
{
  "id": "EV014",
  "mau": "mau-cuoc-goi-sms",
  "data": {
    "title": "Điện thoại cá nhân · Trần Văn Dũng",
    "sec": "SIM di động · 0900 000 003",
    "call": [
      [
        "07:05",
        "in",
        "Chủ nhà xóm Trại (công trình)",
        "01:12"
      ],
      [
        "11:48",
        "out",
        "0900 000 002 · Nguyễn Thị Liên",
        "00:21"
      ],
      [
        "16:30",
        "missed",
        "Cửa hàng vật liệu Tám Hòa",
        ""
      ],
      [
        "20:55",
        "in",
        "anh Lộc đất",
        "00:18"
      ]
    ],
    "sms": [
      [
        "09:15",
        "22/11/2026 · Cửa hàng vật liệu Tám Hòa",
        "Mai anh qua thanh toán nốt 20 bao xi nhé."
      ],
      [
        "18:40",
        "22/11/2026 · anh Lộc đất",
        "Tối tôi qua, mang đủ như đã nói. Chú thu xếp ra gặp."
      ],
      [
        "18:44",
        "22/11/2026 · Gửi: anh Lộc đất",
        "Đừng vào nhà. Đến thì nhắn em."
      ],
      [
        "20:57",
        "22/11/2026 · anh Lộc đất",
        "Tôi đứng cổng vườn rồi."
      ],
      [
        "22:22",
        "22/11/2026 · anh Lộc đất",
        "Chú nhận đủ 150.000.000đ rồi đấy. 8h mai cụ không ký thì chú đền gấp đôi đúng như giấy."
      ],
      [
        "22:25",
        "22/11/2026 · Gửi: anh Lộc đất",
        "Em biết rồi. Anh đừng gọi, mai em nói với cụ."
      ]
    ]
  }
}
```

```json
{
  "id": "EV015",
  "mau": "mau-tin-nhan-chat",
  "data": {
    "chat": {
      "title": "Zalo · Bố Bi",
      "sub": "Ảnh chụp màn hình từ điện thoại Trần Thị Hoa (0900 000 004)",
      "me": "Trần Thị Hoa",
      "clock": "10:05",
      "battery": "54%",
      "blocks": [
        {
          "t": "day",
          "text": "Chủ Nhật, 22/11/2026"
        },
        {
          "t": "msg",
          "from": "them",
          "text": "Hai mẹ con ăn cơm chưa",
          "time": "19:40"
        },
        {
          "t": "msg",
          "from": "me",
          "text": "Ăn rồi. Vừa xong thì cậu út với bà cãi nhau ầm nhà",
          "time": "20:48"
        },
        {
          "t": "msg",
          "from": "them",
          "text": "Lại đất à",
          "time": "20:50"
        },
        {
          "t": "msg",
          "from": "me",
          "text": "Chứ gì nữa. Em chỉ sợ mai bà chia hết cho mấy ông anh, cái sổ tiết kiệm cũng chả đến lượt",
          "time": "21:22"
        },
        {
          "t": "msg",
          "from": "them",
          "text": "Kệ bà. Mà này, 18/12 này anh chị tròn 15 năm, mẹ bảo làm mâm cơm, mình có về được không",
          "time": "21:24"
        },
        {
          "t": "msg",
          "from": "me",
          "text": "Để tính. Đang rối đây",
          "time": "21:25",
          "st": "Đã xem"
        },
        {
          "t": "msg",
          "from": "me",
          "text": "Bà ra sau rồi. Em vào buồng mẹ tìm xem sổ để đâu",
          "time": "21:41"
        },
        {
          "t": "msg",
          "from": "them",
          "text": "Đừng em. Bà biết thì chết",
          "time": "21:42"
        },
        {
          "t": "msg",
          "from": "me",
          "text": "Tủ toàn quần áo với bánh kẹo. Dưới gầm giường có cái tráp gỗ, khóa số, chịu",
          "time": "21:44",
          "st": "Đã xem"
        },
        {
          "t": "msg",
          "from": "me",
          "text": "Ngoài ao vừa ùm một cái, giật cả mình. Chắc cá quẫy",
          "time": "21:46",
          "st": "Đã xem"
        },
        {
          "t": "msg",
          "from": "them",
          "text": "Ra đi cho anh nhờ",
          "time": "21:47"
        },
        {
          "t": "msg",
          "from": "me",
          "text": "Đài tắt, mẹ chưa vào. Thôi em ra đây, không thấy gì cả",
          "time": "21:55",
          "st": "Đã xem"
        },
        {
          "t": "msg",
          "from": "them",
          "text": "Ngủ đi. Đừng nghĩ nữa",
          "time": "21:57"
        }
      ]
    }
  }
}
```

### Câu hỏi Stage 1

### Stage 1 · Trang một

leadIn: Một tờ giấy nằm trong cơi trầu và ba chiếc điện thoại vừa được trích xuất. Ai còn điều chưa nói?

**t1-1** · choice · Tờ giấy trong cơi trầu cho thấy điều gì?
- `chot-xong`: Bà đã chốt xong việc chia toàn bộ tài sản.
- `phan-dau`: Đây mới là phần đầu của điều bà muốn dặn.
- `dong-y-ban`: Bà viết để đồng ý cho họp bán đất hôm sau.
- `trach-ut`: Bà viết để trách chú út sau trận cãi nhau.

**t1-2** · confront · Chị Hoa khai chưa đúng ở đâu? Chọn tài liệu bác từng câu.
- “Tôi nằm với cháu đến hơn mười giờ.” (nguồn: EV006 · Lời khai của Trần Thị Hoa)
- “Tối ấy tôi không vào buồng mẹ.” (nguồn: EV006 · Lời khai của Trần Thị Hoa)

**t1-3** · confront · Anh Dũng khai chưa đúng ở đâu? Chọn tài liệu bác từng câu.
- “Tôi ở nhà ngoài cả tối.” (nguồn: EV005 · Lời khai của Trần Văn Dũng)
- “Còn chuyện đất chưa ai đưa tôi đồng nào.” (nguồn: EV005 · Lời khai của Trần Văn Dũng)

**t1-4** · person · Nếu sáng 23/11 bà không ký, ai phải móc tiền túi ra đền?
- Chọn một người trong danh sách nghi phạm.


---

## GÓI STAGE 2 (Dán vào lệnh mở Stage tiếp `p2b2`)

**outro Stage 1:** Anh Dũng đã nhận cọc và ra phía vườn sau, ngay gần cầu ao. Cô Hoa đã ở trong buồng mẹ.

**leadIn Stage 2:** Phiếu quán và kết quả giám định đã về. Người làm chứng cho nhau tối đó, ai thật sự nhìn thấy ai?

```json
{
  "id": "EV016",
  "mau": "mau-hoa-don-bien-nhan",
  "data": {
    "pages": [
      [
        {
          "t": "title",
          "text": "QUÁN GỐC GẠO",
          "sub": "Đường đê, xã Vân Lãng · Phiếu tính tiền số 0386"
        },
        {
          "t": "table",
          "rows": [
            [
              "Ngày",
              "22/11/2026"
            ],
            [
              "Bàn",
              "anh Lộc + 1 khách"
            ],
            [
              "Giờ vào",
              "21:38"
            ],
            [
              "Giờ tính tiền",
              "22:19"
            ]
          ]
        },
        {
          "t": "table",
          "rows": [
            [
              "Món",
              "Số lượng",
              "Đơn giá",
              "Thành tiền"
            ],
            [
              "Bia hơi",
              "6 cốc",
              "8.000đ",
              "48.000đ"
            ],
            [
              "Lạc rang",
              "1 đĩa",
              "20.000đ",
              "20.000đ"
            ],
            [
              "Lòng lợn luộc",
              "1 đĩa",
              "90.000đ",
              "90.000đ"
            ],
            [
              "Nem chua",
              "10 cái",
              "5.000đ",
              "50.000đ"
            ],
            [
              "Trà đá",
              "2 cốc",
              "3.000đ",
              "6.000đ"
            ],
            [
              "Tổng cộng",
              "",
              "",
              "214.000đ"
            ]
          ]
        },
        {
          "t": "p",
          "text": "Đã thu tiền mặt. Cảm ơn quý khách."
        },
        {
          "t": "sign",
          "who": [
            "Người thu tiền: Chủ quán Gốc Gạo"
          ]
        }
      ]
    ]
  }
}
```

```json
{
  "id": "EV017",
  "mau": "mau-giay-to-co-quan",
  "data": {
    "pages": [
      [
        {
          "t": "letterhead",
          "left": [
            "CƠ QUAN CSĐT CÔNG AN TỈNH NINH BÌNH",
            "PHÒNG KỸ THUẬT HÌNH SỰ",
            "Số: 112/KL-KTHS"
          ],
          "date": "Ninh Bình, ngày 27/11/2026"
        },
        {
          "t": "title",
          "text": "KẾT LUẬN GIÁM ĐỊNH ĐỐI SÁNH",
          "sub": "Dấu vết trên quần áo, giày thu giữ ngày 23/11/2026"
        },
        {
          "t": "h",
          "text": "1. Mẫu gửi giám định"
        },
        {
          "t": "table",
          "rows": [
            [
              "Ký hiệu",
              "Mô tả, nơi thu"
            ],
            [
              "M1",
              "Quần vải nâu gụ cạp chun, cài kim băng; thu trong hòm gỗ tại buồng của vợ chồng anh Trần Văn Dũng, chị Nguyễn Thị Liên"
            ],
            [
              "M2",
              "Đôi giày thể thao trắng của anh Trần Văn Khang"
            ],
            [
              "M3",
              "Quần jeans xanh của chị Trần Thị Hoa"
            ],
            [
              "S1",
              "Đất và chất rải trên mặt kè cầu ao"
            ],
            [
              "S2",
              "Nước và thực vật nổi lấy tại ao"
            ]
          ]
        },
        {
          "t": "h",
          "text": "2. Kết quả"
        },
        {
          "t": "table",
          "rows": [
            [
              "Mẫu",
              "Ghi nhận"
            ],
            [
              "M1 · gấu và ống quần",
              "Có cánh bèo tấm và vi tảo phù hợp với S2; đất đỏ lẫn vỏ trấu phù hợp với S1"
            ],
            [
              "M1 · kim băng ở cạp",
              "Vướng một đoạn sợi len màu tím"
            ],
            [
              "M2",
              "Đất đỏ lẫn tàn tro giấy vàng mã, bám hạt cỏ may; không có vỏ trấu, không có bèo"
            ],
            [
              "M3",
              "Không phát hiện dấu vết của nước ao"
            ]
          ]
        },
        {
          "t": "h",
          "text": "3. Kết luận"
        },
        {
          "t": "p",
          "text": "M1 đã ngâm trong nước có thành phần phù hợp với nước ao S2 và tiếp xúc đất mặt kè. Đất trên M2 không cùng thành phần với đất mặt kè S1. M3 không có dấu hiệu đã tiếp xúc nước ao."
        },
        {
          "t": "p",
          "text": "Sợi len tím trên M1 chưa đủ cơ sở để xác định nguồn từ trang phục cụ thể nào. Giám định không xác định người mặc và thời điểm quần bị ướt."
        },
        {
          "t": "sign",
          "who": [
            "Giám định viên: Đinh Thị Mai",
            "Trưởng phòng Kỹ thuật Hình sự: Thượng tá Phạm Văn Cường"
          ]
        }
      ]
    ]
  }
}
```

### FOLDER KHÓA · CHỈ DÁN EV BÊN TRONG SAU KHI 2B GIẢI ĐÚNG MẬT KHẨU

- title: Đồ của cụ · Dưới gầm giường
- description: Chiếc tráp gỗ cũ cụ Tần không cho ai động vào. Khóa số còn nguyên.
- passwordHint: 4 chữ số (DDMM). Một ngày cả nhà đều biết, chưa chắc là ngày sinh.

### Câu hỏi Stage 2

### Stage 2 · Trang thứ hai

leadIn: Phiếu quán và kết quả giám định đã về. Người làm chứng cho nhau tối đó, ai thật sự nhìn thấy ai?

**t2-1** · choice · Chiếc đài được bật trong hoàn cảnh nào?
- `ba-bat`: Bà tự bật trước khi ra cầu ao rửa chân.
- `hoa-bat`: Cô Hoa bật trong lúc đang tìm đồ ở tủ.
- `sau-nga`: Một người bật khi bà đã gặp nạn dưới ao.
- `dung-bat`: Anh Dũng bật sau khi vừa đi từ ngoài về.

**t2-2** · confront · Chị Liên khai chưa đúng ở đâu? Chọn tài liệu bác từng câu.
- “Mười giờ đài lên, anh Dũng ở nhà ngoài bảo mẹ còn thức.” (nguồn: EV004 · Lời khai của Nguyễn Thị Liên)
- “Quần áo tôi giặt phơi xong từ trước bữa cơm.” (nguồn: EV004 · Lời khai của Nguyễn Thị Liên)
- “Sau bữa cơm tôi không ra phía cầu ao.” (nguồn: EV004 · Lời khai của Nguyễn Thị Liên)

**t2-3** · choice · Câu “Con chưa đọc hết” nhằm ngăn điều gì?
- `dat-khong-ban`: Người kia vội tin rằng đất sẽ không được bán.
- `khong-duoc-phan`: Người kia vội tin rằng mình chẳng được phần.
- `so-bi-lay`: Người kia vội tin rằng sổ tiền đã bị lấy mất.
- `duoi-ut`: Người kia vội tin rằng mẹ muốn đuổi chú út đi.

**t2-4** · nộp kết luận · Diễn biến nào đúng? Chọn người chịu trách nhiệm và một chứng cứ.
- `to-giay`: Giằng co vì tờ giấy, rồi làm như bà còn thức.
- `tien-coc`: Xô xát vì tiền cọc, rồi ra quán lấy cớ vắng nhà.
- `ban-dat`: Cãi vã vì bán đất, rồi quay lại ngõ lúc khuya.
- `luc-tu`: Bị bắt gặp lục tủ, rồi ra sân chụp ảnh che giấu.
- Chọn thêm người chịu trách nhiệm và nộp 1 chứng cứ.

---

### ⛔ DỪNG · EV TRONG FOLDER KHÓA · CHỈ DÁN SAU KHI GIẢI ĐÚNG MẬT KHẨU ⛔

```json
{
  "id": "EV018",
  "mau": "mau-thu-tay-so-ghi-chep",
  "data": {
    "pages": [
      {
        "paper": "ruled",
        "ink": "#1c2b45",
        "blocks": [
          {
            "t": "dt",
            "text": "2"
          },
          {
            "t": "text",
            "text": "để cả cho con Liên."
          },
          {
            "t": "text",
            "text": "Đứa nào thắc mắc thì nhớ lại xem, lúc mẹ ốm liệt ai đổ bô, ai thức đêm. Bố chúng mày mất, ai đứng ra lo cỗ. Nó chưa kêu với mẹ một câu."
          },
          {
            "t": "text",
            "text": "Người ta bảo nó là dâu. Mẹ không nghĩ thế. Nó mới là con gái của mẹ."
          },
          {
            "t": "text",
            "text": "Liên ạ, mẹ hay gắt, hay chê canh mặn, con đừng chấp. Mẹ không quen nói ngọt. Vườn ấy con trồng gì thì trồng, tiền ấy con giữ mà phòng lúc ốm đau, đừng đưa ai."
          },
          {
            "t": "sg",
            "text": "Mẹ Tần"
          }
        ]
      }
    ]
  }
}
```
