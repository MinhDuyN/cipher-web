# Máy Cũ · Prompt giọng đọc các đoạn dẫn chuyện

> Có lời giải, không đưa cho người chơi.

Cần **52 tệp MP3**: 39 câu trong bốn đoạn phim chuyển chặng và 13 trang của màn kết. Bảy câu mở đầu đã có, không cần làm lại. Tất cả là giọng **Hải Yên**.

## Cách làm

1. Dùng **đúng giọng Yên đã làm cho màn mở đầu**. Công cụ cho đưa giọng mẫu thì đưa `case-005-may-cu_intro_03.mp3`.
2. Dán prompt giọng bên dưới vào ô mô tả giọng, một lần cho cả bộ.
3. Mỗi câu: dán khung chữ vào ô lời đọc, dán dòng **Cách nói** vào ô chỉ dẫn. Công cụ không có ô chỉ dẫn thì bỏ dòng đó, đừng dán vào lời đọc.
4. Lưu vào `content/case-005-may-cu/audio/`, **đúng tên tệp**. Xong thì chạy lại `pnpm start`.

Có tệp nào thì câu đó có tiếng, chưa có thì chạy bằng chữ. Nên làm dần từng chặng cũng được.

```text
Vietnamese woman, 23, Southern Mekong Delta accent, warm natural voice, intimate first-person film voice-over, close to the microphone. She is remembering something that really happened to her. Quiet, restrained, never theatrical, not a news reader, not an audiobook. Natural breaths, small pauses at full stops. Quiet dry room, no music, no reverb, no background noise.
```

**Soi lại mỗi tệp**

- Đầu và cuối chỉ trống dưới nửa giây, trong tệp không có nhạc hay tiếng mưa. Game tự thêm mưa, chuông và tiếng phím.
- Giữ nguyên các chữ "hông", "vô", "biểu", "thiệt". Đừng để công cụ sửa thành giọng Bắc.
- Độ to đều nhau giữa các tệp. Câu thì thầm vẫn phải nghe rõ từng chữ.
- Lời trong khung đã đổi số và chữ khó sang cách đọc, nên có chỗ khác chữ hiện trên màn hình.

## 1. Phim vào chặng 2 · Mỗi tối một tấm hình

### `case-005-may-cu_stage2_01.mp3`

**Cách nói:** kể nhỏ, chậm, hơi rùng mình khi nhận ra cái tên. Khoảng 7 giây.

```text
Tên đó tôi thấy hoài. Cái giấy dán ở cột điện đầu hẻm, đi ngang bao nhiêu lần mà chưa bữa nào đứng lại đọc.
```

### `case-005-may-cu_stage2_02.mp3`

**Cách nói:** bình thường, tới "ba cuộc" thì khựng lại. Khoảng 5 giây.

```text
Tôi nhắn cho anh Phong, chồng chị, số ghi dưới giấy. Anh gọi lại liền, ba cuộc.
```

### `case-005-may-cu_stage2_03.mp3`

**Cách nói:** dè dặt, như đang mở đồ của người khác. Khoảng 7 giây.

```text
Tôi chưa dám bắt máy. Tôi mở tin nhắn của chị Thư trước, chưa ai đăng xuất. Có mỗi một khung, lưu tên Mập.
```

### `case-005-may-cu_stage2_04.mp3`

**Cách nói:** áy náy, thở nhẹ trước câu cuối. Khoảng 9 giây.

```text
Hộp thư, sổ ghi chú, ngân hàng thì cái nào cũng đòi mật khẩu. Đồ riêng của người ta. Tôi ngồi nhìn một hồi, rồi bấm Quên mật khẩu.
```

### `case-005-may-cu_stage2_05.mp3`

**Cách nói:** thương anh Phong, chậm, nhỏ dần. Khoảng 7 giây.

```text
Tới lúc nghe máy, anh nói tới khuya. Dưới giấy còn số của Vy, em gái chị. Anh biểu khoan gọi, Vy đang giận anh.
```

### `case-005-may-cu_stage2_06.mp3`

**Cách nói:** bình thường, đang ăn dở thì giật mình. Khoảng 3 giây.

```text
Tối sau, tôi đang ăn mì thì máy lại kêu.
```

### `case-005-may-cu_stage2_07.mp3`

**Cách nói:** kể đều, câu cuối nói lướt như chuyện không quan trọng. Khoảng 9 giây.

```text
Chiều mùng bảy, tôi gặp anh Phong ở quán Hiên Mưa. Anh ít nói, cứ nhìn cái máy hoài. Tôi chụp đại một tấm góc quán, rồi quên luôn.
```

### `case-005-may-cu_stage2_08.mp3`

**Cách nói:** thấp giọng, ngắn gọn. Khoảng 2 giây.

```text
Tối đó, lại thêm một tấm.
```

### `case-005-may-cu_stage2_09.mp3`

**Cách nói:** nói như một mình, thắc mắc thiệt lòng. Khoảng 6 giây.

```text
Người ta nói chị ôm tiền đi trốn. Vậy mà hình cứ về đều đều, như ai đó đang đi chơi.
```

## 2. Phim vào chặng 3 · Đừng nói với anh ấy

### `case-005-may-cu_stage3_01.mp3`

**Cách nói:** ngờ vực, lạnh hơn một chút. Khoảng 7 giây.

```text
Cái cửa đó, anh Phong chưa từng kể với tôi. Sáng mười ba anh có chạy tới trung tâm, anh cũng không kể.
```

### `case-005-may-cu_stage3_02.mp3`

**Cách nói:** bất an, như vừa nhận ra mình dại. Khoảng 7 giây.

```text
Vậy mà tấm nào hiện lên, tôi cũng gửi cho anh coi liền. Tối bữa coi hình biển, anh còn cảm ơn tôi.
```

### `case-005-may-cu_stage3_03.mp3`

**Cách nói:** quyết định xong, giọng vững lại. Khoảng 6 giây.

```text
Sáng hôm sau, tôi nhắn cho người mà chị Thư kêu là chị Hai. Chị Lệ, giám đốc trung tâm Nắng Mai.
```

### `case-005-may-cu_stage3_04.mp3`

**Cách nói:** thấp giọng, chậm, có khoảng dừng sau "vẫn về". Khoảng 3 giây.

```text
Hình vẫn về. Tối mùng tám, một ổ bánh kem.
```

### `case-005-may-cu_stage3_05.mp3`

**Cách nói:** kể đều, đọc rõ cái tên Lê Hữu Toàn. Khoảng 10 giây.

```text
Trưa mùng chín, chị Lệ gửi tôi tờ đơn chị nộp công an năm ngoái. Trong đó có một cái tên tôi chưa nghe bao giờ. Lê Hữu Toàn, tài xế của trung tâm.
```

### `case-005-may-cu_stage3_06.mp3`

**Cách nói:** cố nhớ mà không ra, câu cuối nói bình thường. Khoảng 6 giây.

```text
Tối đó, một góc quán. Tôi nhìn thấy quen mà không nhớ ở đâu. Tấm nào tôi cũng gửi cho chị Lệ.
```

### `case-005-may-cu_stage3_07.mp3`

**Cách nói:** mệt nhưng vẫn để ý từng món. Khoảng 9 giây.

```text
Mùng mười, máy im ru. Tôi lục mấy cái tệp chị Thư cất, gặp một tờ phiếu khám. Trên trang của phường thì còn đăng sổ trực đêm vỡ đê.
```

### `case-005-may-cu_stage3_08.mp3`

**Cách nói:** hơi bực, câu cuối nhẹ nhõm. Khoảng 7 giây.

```text
Rồi tôi hỏi thẳng anh Khôi, sao đồ của chị Thư còn nguyên trong máy. Vòng vo một hồi, anh mới chịu nói thiệt.
```

## 3. Phim vào chặng 4 · Người bên kia màn hình

### `case-005-may-cu_stage4_01.mp3`

**Cách nói:** hối hận, câu cuối nghẹn nhẹ, không khóc. Khoảng 8 giây.

```text
Tôi nhắn xin lỗi anh Phong. Tôi kể hết, kể luôn mấy bữa nay tôi nghĩ gì về anh. Anh chỉ hỏi, còn tấm nào nữa hông.
```

### `case-005-may-cu_stage4_02.mp3`

**Cách nói:** rất nhỏ, như không muốn ngắt lời anh. Khoảng 2 giây.

```text
Khuya đó, tới lượt anh kể.
```

### `case-005-may-cu_stage4_03.mp3`

**Cách nói:** chậm, buồn, dừng lâu giữa hai câu. Khoảng 5 giây.

```text
Anh nói nghe tới đó anh cúp máy, anh mừng. Rồi anh ghét mình vì đã mừng.
```

### `case-005-may-cu_stage4_04.mp3`

**Cách nói:** sốt ruột, câu cuối liều. Khoảng 10 giây.

```text
Còn anh Toàn, chị Lệ kể đêm đó anh lấy xe đi tới khuya. Tôi gọi, chuông đổ hoài không ai bắt. Tôi mở trang đi chợ của chị Thư, gõ đại một câu.
```

### `case-005-may-cu_stage4_05.mp3`

**Cách nói:** gần như thì thầm, lạnh người ở câu cuối. Khoảng 4 giây.

```text
Gần năm giờ sáng, trang đi chợ có thêm một dòng. Không phải tôi viết.
```

### `case-005-may-cu_stage4_06.mp3`

**Cách nói:** hơi mệt vì bị gắt, rồi dịu lại. Khoảng 7 giây.

```text
Tôi tìm tới Vy, em gái chị Thư. Vy gắt ngay câu đầu. Vậy mà nói một hồi, chị kể luôn chuyện hai mươi triệu.
```

### `case-005-may-cu_stage4_07.mp3`

**Cách nói:** chậm, từng câu một, nặng ở "giấy tờ". Khoảng 5 giây.

```text
Tối đó, sáu tấm về một lượt. Lần này không phải hình đi chơi. Là giấy tờ.
```

### `case-005-may-cu_stage4_08.mp3`

**Cách nói:** bình thường, tò mò ở "sáu con số". Khoảng 6 giây.

```text
Ngoài màn hình còn thư mục Nắng Mai. Đồ chỗ làm, chị Thư gom hết vô đó, khóa bằng sáu con số.
```

### `case-005-may-cu_stage4_09.mp3`

**Cách nói:** cảnh giác, câu cuối dứt khoát. Khoảng 8 giây.

```text
Sáng mười bốn, chị Lệ nhắn muốn mua lại cái máy, gần gấp đôi giá tôi mua. Có mấy chuyện tôi muốn nhìn mặt chị mà hỏi.
```

### `case-005-may-cu_stage4_10.mp3`

**Cách nói:** căng, thở nhẹ, cố giữ bình tĩnh. Khoảng 7 giây.

```text
Sáng mười lăm, tôi đem máy qua. Anh Phong đứng chờ ở đầu cầu, dặn nửa tiếng không thấy tôi ra thì anh vô.
```

### `case-005-may-cu_stage4_11.mp3`

**Cách nói:** dè dặt, nhỏ, như vừa bước vô vừa nhìn quanh. Khoảng 5 giây.

```text
Cổng mở sẵn, không có ai. Chị nhắn tôi lên thẳng tầng hai.
```

### `case-005-may-cu_stage4_12.mp3`

**Cách nói:** chậm, để ý từng thứ một. Câu cuối hạ giọng, thấy có gì đó không ổn. Khoảng 9 giây.

```text
Tiền đã đếm sẵn trên bàn. Chị Lệ rót trà, không hỏi thăm tôi câu nào. Chị hỏi trong máy còn gì của Thư không.
```

### `case-005-may-cu_stage4_13.mp3`

**Cách nói:** câu đầu làm như bình thường, câu sau khựng lại. Khoảng 7 giây.

```text
Tôi nói để em mở lên cho chị coi. Vừa bật nắp, góc màn hình hiện một dòng nhỏ.
```

### `case-005-may-cu_stage4_14.mp3`

**Cách nói:** nói nhỏ và nhanh hơn, như sợ có người nghe. Nghỉ một nhịp trước câu cuối, rồi đọc câu cuối chậm lại. Khoảng 10 giây.

```text
Tôi gập máy lại, kiếm cớ đi về. Chị đứng ở đầu cầu thang nhìn theo. Dòng đó, trong Cài đặt vẫn còn giữ.
```

## 4. Phim vào chặng 5 · Mười phút

### `case-005-may-cu_stage5_01.mp3`

**Cách nói:** lạnh người, dừng lâu giữa hai câu. Khoảng 5 giây.

```text
Vậy là cái máy này từng ở trong căn nhà đó. Trước tôi hơn một năm.
```

### `case-005-may-cu_stage5_02.mp3`

**Cách nói:** ngắn, từng việc một, đang sợ. Khoảng 3 giây.

```text
Tôi khóa cửa, tắt đèn, úp máy xuống bàn.
```

### `case-005-may-cu_stage5_03.mp3`

**Cách nói:** bớt sợ, giọng nghiêm lại. Khoảng 8 giây.

```text
Anh Phong cho tôi số của anh Trị, công an phường. Anh Trị nghe xong, dặn tôi giữ kỹ cái máy, sáng mười bảy đem lên gặp anh.
```

### `case-005-may-cu_stage5_04.mp3`

**Cách nói:** mệt, khuya, nói chậm. Khoảng 8 giây.

```text
Tôi không ngủ được, ngồi tìm lại đêm vỡ đê. Phường vẫn còn để camera ở đầu cầu, hồi đó cho bà con coi mực nước.
```

### `case-005-may-cu_stage5_05.mp3`

**Cách nói:** ngập ngừng, nhỏ dần ở câu cuối. Khoảng 7 giây.

```text
Rồi tới trang của một xã phía dưới, cuối con kinh. Có mấy tờ thông báo cũ. Tôi để trang mở đó, chưa dám đọc.
```

### `case-005-may-cu_stage5_06.mp3`

**Cách nói:** tỉnh hẳn, thấp giọng. Khoảng 3 giây.

```text
Hai giờ mười một phút sáng, nó lại kêu.
```

### `case-005-may-cu_stage5_07.mp3`

**Cách nói:** ngạc nhiên, chậm rãi. Khoảng 3 giây.

```text
Không phải hình. Một đoạn ghi âm, hai mươi lăm phút.
```

### `case-005-may-cu_stage5_08.mp3`

**Cách nói:** rất nhỏ, sát mic, để trống một nhịp trước câu cuối. Khoảng 3 giây.

```text
Tôi đeo tai nghe vô. Lúc đầu chỉ có tiếng mưa.
```

## 5. Màn kết

Mỗi tệp là một trang. Đọc xong thì trang tự lật, trang cuối đứng lại. Yên kể khi mọi chuyện đã xong, nên giọng bình tĩnh và chậm hơn bốn đoạn phim.

### `case-005-may-cu_ending_01.mp3`

**Mười phút.** **Cách nói:** kể chậm, bình thản, câu đầu như nói thêm cho rõ. Khoảng 14 giây.

```text
Sau này nghe anh Toàn khai, tôi mới biết hết chuyện đêm đó. Chị Thư tới trung tâm vì mười bốn cuốn hộ chiếu. Chị gói hết vào túi chống nước, đưa lên xe trước, rồi đứng chờ tới lượt mình. Chị Lệ hứa mười phút sẽ quay lại.
```

### `case-005-may-cu_ending_02.mp3`

**Mười phút.** **Cách nói:** lạnh và chậm, không trách móc. Khoảng 18 giây.

```text
Anh nói chị Lệ mở túi ra coi ngay trên xe. Trong đó có sáu tờ giấy nhận tiền, có chữ ký của chính mình. Anh hỏi có vòng lại không. Chị Lệ nói người ta có chân, tự biết đi. Điện thoại của chị Thư cũng nằm trong cái túi ấy, nên người đứng dưới mái hiên không gọi được cho ai.
```

### `case-005-may-cu_ending_03.mp3`

**Mười phút.** **Cách nói:** ngắn, để trống sau mỗi câu. Khoảng 6 giây.

```text
Hơn nửa tiếng sau, phường gọi hỏi dãy ki-ốt còn người không. Chị Lệ nói đi hết từ chiều rồi.
```

### `case-005-may-cu_ending_04.mp3`

**Mười phút.** **Cách nói:** chậm, câu cuối nhỏ mà chắc. Khoảng 14 giây.

```text
Còn chuyện sau đó thì chính chiếc laptop này kể. Hai hôm sau, chị Lệ mở nó ra và viết lời từ biệt thay cho chị Thư. Mười ba tháng sau, chiếc máy tự nối lại quai phai nhà chị. Nó không biết giữ bí mật cho ai cả.
```

Chữ trên màn hình của câu này viết "Wi-Fi", không viết "quai phai".

### `case-005-may-cu_ending_05.mp3`

**Những người ở rất gần.** **Cách nói:** thương anh Phong, câu cuối nhỏ dần. Khoảng 18 giây.

```text
Coi lại sổ trực, tôi mới thấy đêm đó anh Phong lái vỏ lãi qua con đường song song, cách vợ bốn trăm mét. Anh chở được mười một người ra khỏi vùng ngập. Anh kể anh không ghé, vì bộ đàm nói chỗ đó hết người rồi. Sáng ra anh chạy tới, thấy cửa mở, cứ nghĩ là tại mình trễ.
```

### `case-005-may-cu_ending_06.mp3`

**Những người ở rất gần.** **Cách nói:** tiếc nuối, câu cuối thở ra. Khoảng 25 giây.

```text
Vy kể Vy giận chị suốt mười ba tháng, vì hai mươi triệu tưởng là tiền ăn cắp. Đó là tiền chị Thư dành dụm. Vy cũng là người duy nhất biết chiếc vòng chỉ đỏ có khắc chữ vê, nhưng chưa từng đọc tờ thông báo của xã bên. Còn anh Phong từng gọi xuống xã đó, nghe tả chiếc vòng lạ thì mừng rỡ cúp máy. Hai người mà chịu nói với nhau một câu, chị đã được về sớm hơn.
```

Chữ trên màn hình của câu này viết "chữ V".

### `case-005-may-cu_ending_07.mp3`

**Những người ở rất gần.** **Cách nói:** lặng, câu cuối hơi bất ngờ. Khoảng 13 giây.

```text
Anh Toàn cầm lái đêm đó, rồi im lặng hơn một năm. Chị Lệ kêu anh quăng chiếc laptop xuống sông, anh không quăng. Mỗi tối anh gửi đi một tấm ảnh, mong anh Phong nhìn thấy. Người nhìn thấy lại là tôi.
```

### `case-005-may-cu_ending_08.mp3`

**Trả lại tên.** **Cách nói:** kể đều, nhẹ người nhưng không vui. Khoảng 19 giây.

```text
Trưa ngày mười bảy tháng mười hai, tôi với anh Phong còn ngồi ở phường thì anh Toàn bước vô. Anh tự khai, tờ lời khai dài hai trang. Chiều đó, chị Lệ được mời lên làm việc. Mười bốn cuốn hộ chiếu nằm trong một cái tủ ở tầng hai nhà chị, vẫn gói trong túi chống nước. Vụ của chị còn dài.
```

### `case-005-may-cu_ending_09.mp3`

**Trả lại tên.** **Cách nói:** trang trọng, đọc rõ tên Trần Khánh Thư. Khoảng 14 giây.

```text
Ngày hai mươi bảy tháng mười hai, tấm bia "Vô danh, nữ" ở nghĩa trang Tân Kinh Xáng được sơn lại. Trên đó giờ có tên Trần Khánh Thư. Mười bốn gia đình đứng thành một hàng dài. Có người từng ném đồ vào nhà mẹ chị.
```

### `case-005-may-cu_ending_10.mp3`

**Trả lại tên.** **Cách nói:** rất chậm, để nhiều khoảng lặng. Khoảng 12 giây.

```text
Không ai biết phải nói gì. Một bác lớn tuổi đặt cuốn hộ chiếu của con mình xuống cạnh bó bông, đứng một lát, rồi cầm lên lại. Anh Phong để chiếc nhẫn vào chỗ cuốn hộ chiếu vừa nằm.
```

### `case-005-may-cu_ending_11.mp3`

**Một ảnh mới.** **Cách nói:** dịu lại, thoáng cười ở "để tính sau". Khoảng 9 giây.

```text
Tôi trả laptop cho anh Phong. Anh hỏi tôi lấy gì đi xin việc, tôi nói để tính sau. Trước khi đăng xuất, tôi mở thư mục "Nhà mình" lần cuối.
```

### `case-005-may-cu_ending_12.mp3`

**Một ảnh mới.** **Cách nói:** ấm, chậm, câu cuối hỏi nhẹ. Khoảng 13 giây.

```text
Tôi thêm vào đó một tấm ảnh. Vẫn góc tường có những vạch bút chì ghi mực nước từng năm, giờ có thêm vạch hai ngàn không trăm hai mươi lăm, nét chữ của anh Phong. Máy hỏi: "Đồng bộ một ảnh mới?"
```

### `case-005-may-cu_ending_13.mp3`

**Một ảnh mới.** **Cách nói:** nhỏ, ấm, để trống một nhịp giữa hai câu. Khoảng 3 giây.

```text
Tôi bấm Có. Lần này, đó là ảnh mới thật.
```

### `case-005-may-cu_ending_14.mp3`

**Trước pháp luật.** **Cách nói:** rõ, chắc, không hả hê. Khoảng 22 giây.

```text
Qua Tết, anh Trị gọi cho tôi. Hồ sơ đã chuyển lên công an tỉnh. Chị Lệ bị khởi tố và tạm giam. Chị phải chịu trách nhiệm về việc bỏ chị Thư lại giữa vùng ngập, báo với phường là không còn ai, rồi viết lời từ biệt giả để che đi. Còn một tỷ hai trăm sáu mươi triệu tiền cọc của mười bốn gia đình là một tội khác, phải trả lời riêng.
```

### `case-005-may-cu_ending_15.mp3`

**Trước pháp luật.** **Cách nói:** chậm, trầm, để trống một nhịp trước câu cuối. Khoảng 19 giây.

```text
Anh Toàn cũng bị khởi tố, vì đã lái xe đi và im lặng hơn một năm. Anh tự tới khai, chuyện đó tòa sẽ xét, nhưng không xóa được đêm mười hai tháng mười một. Anh Trị nói ra tòa, ai làm phần nào thì chịu phần đó. Suốt mười ba tháng, người ta kêu chị Thư là kẻ ôm tiền bỏ trốn. Giờ thì ai cũng biết, chị không lấy của ai một đồng nào.
```
