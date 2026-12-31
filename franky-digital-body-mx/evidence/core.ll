declare i16 @llvm.bswap.i16(i16)
declare i32 @llvm.bswap.i32(i32)
declare i64 @llvm.bswap.i64(i64)
declare i64 @llvm.ctpop.i64(i64)
declare i64 @llvm.ctlz.i64(i64, i1 immarg)
declare i64 @llvm.cttz.i64(i64, i1 immarg)
declare i64 @llvm.fshl.i64(i64, i64, i64)
declare i64 @llvm.fshr.i64(i64, i64, i64)
declare void @llvm.memmove.p0.p0.i64(ptr, ptr, i64, i1 immarg)
declare void @llvm.memset.p0.i64(ptr, i8, i64, i1 immarg)
declare ptr @memchr(ptr, i32, i64)

define i64 @mx_valid(ptr %mem, i64 %size, ptr %err, i64 %arg0) {
entry:
  %r0 = alloca i64, align 8
  %r1 = alloca i64, align 8
  %r2 = alloca i64, align 8
  %r3 = alloca i64, align 8
  %r4 = alloca i64, align 8
  %r5 = alloca i64, align 8
  %r6 = alloca i64, align 8
  %r7 = alloca i64, align 8
  %r8 = alloca i64, align 8
  %r9 = alloca i64, align 8
  %r10 = alloca i64, align 8
  %r11 = alloca i64, align 8
  %r12 = alloca i64, align 8
  %r13 = alloca i64, align 8
  %r14 = alloca i64, align 8
  %r15 = alloca i64, align 8
  %r16 = alloca i64, align 8
  %r17 = alloca i64, align 8
  %r18 = alloca i64, align 8
  %r19 = alloca i64, align 8
  %r20 = alloca i64, align 8
  %r21 = alloca i64, align 8
  %r22 = alloca i64, align 8
  %r23 = alloca i64, align 8
  %r24 = alloca i64, align 8
  %r25 = alloca i64, align 8
  %r26 = alloca i64, align 8
  %r27 = alloca i64, align 8
  %r28 = alloca i64, align 8
  %r29 = alloca i64, align 8
  %r30 = alloca i64, align 8
  %r31 = alloca i64, align 8
  %r32 = alloca i64, align 8
  %r33 = alloca i64, align 8
  %r34 = alloca i64, align 8
  %r35 = alloca i64, align 8
  %r36 = alloca i64, align 8
  %r37 = alloca i64, align 8
  %r38 = alloca i64, align 8
  %r39 = alloca i64, align 8
  %r40 = alloca i64, align 8
  %r41 = alloca i64, align 8
  %r42 = alloca i64, align 8
  %r43 = alloca i64, align 8
  %r44 = alloca i64, align 8
  %r45 = alloca i64, align 8
  %r46 = alloca i64, align 8
  %r47 = alloca i64, align 8
  %r48 = alloca i64, align 8
  %r49 = alloca i64, align 8
  %r50 = alloca i64, align 8
  %r51 = alloca i64, align 8
  %r52 = alloca i64, align 8
  %r53 = alloca i64, align 8
  %r54 = alloca i64, align 8
  %r55 = alloca i64, align 8
  %r56 = alloca i64, align 8
  %r57 = alloca i64, align 8
  %r58 = alloca i64, align 8
  %r59 = alloca i64, align 8
  %r60 = alloca i64, align 8
  %r61 = alloca i64, align 8
  %r62 = alloca i64, align 8
  %r63 = alloca i64, align 8
  %r64 = alloca i64, align 8
  %r65 = alloca i64, align 8
  %r66 = alloca i64, align 8
  %r67 = alloca i64, align 8
  %r68 = alloca i64, align 8
  store i64 %arg0, ptr %r0, align 8
  store i64 0, ptr %r1, align 8
  %v0 = load i64, ptr %r0, align 8
  %v1 = load i64, ptr %r1, align 8
  %v2 = icmp eq i64 %v0, %v1
  %v3 = zext i1 %v2 to i64
  store i64 %v3, ptr %r2, align 8
  %v4 = load i64, ptr %r2, align 8
  %v5 = icmp eq i64 %v4, 0
  br i1 %v5, label %L0, label %v6
v6:
  store i64 0, ptr %r3, align 8
  %v7 = load i64, ptr %r3, align 8
  ret i64 %v7
L0:
  store i64 64, ptr %r4, align 8
  %v8 = load i64, ptr %r0, align 8
  %v9 = load i64, ptr %r4, align 8
  %v10 = icmp ugt i64 %v8, %v9
  %v11 = zext i1 %v10 to i64
  store i64 %v11, ptr %r5, align 8
  %v12 = load i64, ptr %r5, align 8
  %v13 = icmp eq i64 %v12, 0
  br i1 %v13, label %L1, label %v14
v14:
  store i64 0, ptr %r6, align 8
  %v15 = load i64, ptr %r6, align 8
  ret i64 %v15
L1:
  store i64 %size, ptr %r7, align 8
  store i64 40, ptr %r8, align 8
  %v16 = load i64, ptr %r0, align 8
  %v17 = load i64, ptr %r8, align 8
  %v18 = mul i64 %v16, %v17
  store i64 %v18, ptr %r9, align 8
  %v19 = load i64, ptr %r7, align 8
  %v20 = load i64, ptr %r9, align 8
  %v21 = icmp ult i64 %v19, %v20
  %v22 = zext i1 %v21 to i64
  store i64 %v22, ptr %r10, align 8
  %v23 = load i64, ptr %r10, align 8
  %v24 = icmp eq i64 %v23, 0
  br i1 %v24, label %L2, label %v25
v25:
  store i64 0, ptr %r11, align 8
  %v26 = load i64, ptr %r11, align 8
  ret i64 %v26
L2:
  store i64 18446744073709551615, ptr %r12, align 8
  %v27 = load i64, ptr %r12, align 8
  store i64 %v27, ptr %r13, align 8
  store i64 64, ptr %r14, align 8
  %v28 = load i64, ptr %r0, align 8
  %v29 = load i64, ptr %r14, align 8
  %v30 = icmp ult i64 %v28, %v29
  %v31 = zext i1 %v30 to i64
  store i64 %v31, ptr %r15, align 8
  %v32 = load i64, ptr %r15, align 8
  %v33 = icmp eq i64 %v32, 0
  br i1 %v33, label %L3, label %v34
v34:
  store i64 1, ptr %r16, align 8
  %v35 = load i64, ptr %r16, align 8
  %v36 = load i64, ptr %r0, align 8
  %v37 = and i64 %v36, 63
  %v38 = shl i64 %v35, %v37
  store i64 %v38, ptr %r17, align 8
  %v39 = load i64, ptr %r17, align 8
  %v40 = load i64, ptr %r16, align 8
  %v41 = sub i64 %v39, %v40
  store i64 %v41, ptr %r19, align 8
  %v42 = load i64, ptr %r19, align 8
  store i64 %v42, ptr %r13, align 8
  br label %L3
L3:
  store i64 0, ptr %r20, align 8
  %v43 = load i64, ptr %r20, align 8
  store i64 %v43, ptr %r21, align 8
  store i64 0, ptr %r22, align 8
  %v44 = load i64, ptr %r22, align 8
  store i64 %v44, ptr %r23, align 8
  br label %L4
L4:
  %v45 = load i64, ptr %r23, align 8
  %v46 = load i64, ptr %r0, align 8
  %v47 = icmp ult i64 %v45, %v46
  %v48 = zext i1 %v47 to i64
  store i64 %v48, ptr %r24, align 8
  %v49 = load i64, ptr %r24, align 8
  %v50 = icmp eq i64 %v49, 0
  br i1 %v50, label %L5, label %v51
v51:
  store i64 40, ptr %r25, align 8
  %v52 = load i64, ptr %r23, align 8
  %v53 = load i64, ptr %r25, align 8
  %v54 = mul i64 %v52, %v53
  store i64 %v54, ptr %r26, align 8
  store i64 8, ptr %r27, align 8
  %v55 = load i64, ptr %r26, align 8
  %v56 = load i64, ptr %r27, align 8
  %v57 = add i64 %v55, %v56
  store i64 %v57, ptr %r28, align 8
  %v58 = load i64, ptr %r28, align 8
  %v59 = icmp ugt i64 %v58, %size
  %v60 = sub i64 %size, %v58
  %v61 = icmp ugt i64 8, %v60
  br i1 %v59, label %range_error, label %v62, !prof !0
v62:
  br i1 %v61, label %range_error, label %v63, !prof !0
v63:
  %v64 = getelementptr i8, ptr %mem, i64 %v58
  %v65 = load i64, ptr %v64, align 1
  store i64 %v65, ptr %r29, align 8
  %v66 = load i64, ptr %r13, align 8
  %v67 = xor i64 %v66, -1
  store i64 %v67, ptr %r31, align 8
  %v68 = load i64, ptr %r29, align 8
  %v69 = load i64, ptr %r31, align 8
  %v70 = and i64 %v68, %v69
  store i64 %v70, ptr %r32, align 8
  store i64 0, ptr %r33, align 8
  %v71 = load i64, ptr %r32, align 8
  %v72 = load i64, ptr %r33, align 8
  %v73 = icmp ne i64 %v71, %v72
  %v74 = zext i1 %v73 to i64
  store i64 %v74, ptr %r34, align 8
  %v75 = load i64, ptr %r34, align 8
  %v76 = icmp eq i64 %v75, 0
  br i1 %v76, label %L6, label %v77
v77:
  store i64 0, ptr %r35, align 8
  %v78 = load i64, ptr %r35, align 8
  ret i64 %v78
L6:
  store i64 40, ptr %r36, align 8
  %v79 = load i64, ptr %r23, align 8
  %v80 = load i64, ptr %r36, align 8
  %v81 = mul i64 %v79, %v80
  store i64 %v81, ptr %r37, align 8
  %v82 = load i64, ptr %r37, align 8
  %v83 = icmp ugt i64 %v82, %size
  %v84 = sub i64 %size, %v82
  %v85 = icmp ugt i64 8, %v84
  br i1 %v83, label %range_error, label %v86, !prof !0
v86:
  br i1 %v85, label %range_error, label %v87, !prof !0
v87:
  %v88 = getelementptr i8, ptr %mem, i64 %v82
  %v89 = load i64, ptr %v88, align 1
  store i64 %v89, ptr %r38, align 8
  store i64 0, ptr %r39, align 8
  %v90 = load i64, ptr %r38, align 8
  %v91 = load i64, ptr %r39, align 8
  %v92 = icmp ne i64 %v90, %v91
  %v93 = zext i1 %v92 to i64
  store i64 %v93, ptr %r40, align 8
  %v94 = load i64, ptr %r40, align 8
  %v95 = icmp eq i64 %v94, 0
  br i1 %v95, label %L7, label %v96
v96:
  store i64 0, ptr %r41, align 8
  %v97 = load i64, ptr %r41, align 8
  ret i64 %v97
L7:
  store i64 1, ptr %r42, align 8
  %v98 = load i64, ptr %r23, align 8
  %v99 = load i64, ptr %r42, align 8
  %v100 = add i64 %v98, %v99
  store i64 %v100, ptr %r43, align 8
  %v101 = load i64, ptr %r43, align 8
  store i64 %v101, ptr %r23, align 8
  br label %L4
L5:
  store i64 0, ptr %r44, align 8
  %v102 = load i64, ptr %r44, align 8
  store i64 %v102, ptr %r45, align 8
  br label %L8
L8:
  %v103 = load i64, ptr %r45, align 8
  %v104 = load i64, ptr %r0, align 8
  %v105 = icmp ult i64 %v103, %v104
  %v106 = zext i1 %v105 to i64
  store i64 %v106, ptr %r46, align 8
  %v107 = load i64, ptr %r46, align 8
  %v108 = icmp eq i64 %v107, 0
  br i1 %v108, label %L9, label %v109
v109:
  store i64 0, ptr %r47, align 8
  %v110 = load i64, ptr %r47, align 8
  store i64 %v110, ptr %r23, align 8
  br label %L10
L10:
  %v111 = load i64, ptr %r23, align 8
  %v112 = load i64, ptr %r0, align 8
  %v113 = icmp ult i64 %v111, %v112
  %v114 = zext i1 %v113 to i64
  store i64 %v114, ptr %r48, align 8
  %v115 = load i64, ptr %r48, align 8
  %v116 = icmp eq i64 %v115, 0
  br i1 %v116, label %L11, label %v117
v117:
  store i64 40, ptr %r49, align 8
  %v118 = load i64, ptr %r23, align 8
  %v119 = load i64, ptr %r49, align 8
  %v120 = mul i64 %v118, %v119
  store i64 %v120, ptr %r50, align 8
  store i64 8, ptr %r51, align 8
  %v121 = load i64, ptr %r50, align 8
  %v122 = load i64, ptr %r51, align 8
  %v123 = add i64 %v121, %v122
  store i64 %v123, ptr %r52, align 8
  %v124 = load i64, ptr %r52, align 8
  %v125 = icmp ugt i64 %v124, %size
  %v126 = sub i64 %size, %v124
  %v127 = icmp ugt i64 8, %v126
  br i1 %v125, label %range_error, label %v128, !prof !0
v128:
  br i1 %v127, label %range_error, label %v129, !prof !0
v129:
  %v130 = getelementptr i8, ptr %mem, i64 %v124
  %v131 = load i64, ptr %v130, align 1
  store i64 %v131, ptr %r53, align 8
  %v132 = load i64, ptr %r21, align 8
  %v133 = xor i64 %v132, -1
  store i64 %v133, ptr %r55, align 8
  %v134 = load i64, ptr %r53, align 8
  %v135 = load i64, ptr %r55, align 8
  %v136 = and i64 %v134, %v135
  store i64 %v136, ptr %r56, align 8
  store i64 0, ptr %r57, align 8
  %v137 = load i64, ptr %r56, align 8
  %v138 = load i64, ptr %r57, align 8
  %v139 = icmp eq i64 %v137, %v138
  %v140 = zext i1 %v139 to i64
  store i64 %v140, ptr %r58, align 8
  %v141 = load i64, ptr %r58, align 8
  %v142 = icmp eq i64 %v141, 0
  br i1 %v142, label %L12, label %v143
v143:
  store i64 1, ptr %r59, align 8
  %v144 = load i64, ptr %r59, align 8
  %v145 = load i64, ptr %r23, align 8
  %v146 = and i64 %v145, 63
  %v147 = shl i64 %v144, %v146
  store i64 %v147, ptr %r60, align 8
  %v148 = load i64, ptr %r21, align 8
  %v149 = load i64, ptr %r60, align 8
  %v150 = or i64 %v148, %v149
  store i64 %v150, ptr %r61, align 8
  %v151 = load i64, ptr %r61, align 8
  store i64 %v151, ptr %r21, align 8
  br label %L12
L12:
  store i64 1, ptr %r62, align 8
  %v152 = load i64, ptr %r23, align 8
  %v153 = load i64, ptr %r62, align 8
  %v154 = add i64 %v152, %v153
  store i64 %v154, ptr %r63, align 8
  %v155 = load i64, ptr %r63, align 8
  store i64 %v155, ptr %r23, align 8
  br label %L10
L11:
  store i64 1, ptr %r64, align 8
  %v156 = load i64, ptr %r45, align 8
  %v157 = load i64, ptr %r64, align 8
  %v158 = add i64 %v156, %v157
  store i64 %v158, ptr %r65, align 8
  %v159 = load i64, ptr %r65, align 8
  store i64 %v159, ptr %r45, align 8
  br label %L8
L9:
  %v160 = load i64, ptr %r21, align 8
  %v161 = load i64, ptr %r13, align 8
  %v162 = icmp eq i64 %v160, %v161
  %v163 = zext i1 %v162 to i64
  store i64 %v163, ptr %r66, align 8
  %v164 = load i64, ptr %r66, align 8
  %v165 = icmp eq i64 %v164, 0
  br i1 %v165, label %L13, label %v166
v166:
  store i64 1, ptr %r67, align 8
  %v167 = load i64, ptr %r67, align 8
  ret i64 %v167
L13:
  store i64 0, ptr %r68, align 8
  %v168 = load i64, ptr %r68, align 8
  ret i64 %v168
range_error:
  store i64 1, ptr %err, align 1
  ret i64 0
division_error:
  store i64 2, ptr %err, align 1
  ret i64 0
propagate:
  ret i64 0
}

define i64 @mx_propagate(ptr %mem, i64 %size, ptr %err, i64 %arg0) {
entry:
  %r0 = alloca i64, align 8
  %r1 = alloca i64, align 8
  %r2 = alloca i64, align 8
  %r3 = alloca i64, align 8
  %r4 = alloca i64, align 8
  %r5 = alloca i64, align 8
  %r6 = alloca i64, align 8
  %r7 = alloca i64, align 8
  %r8 = alloca i64, align 8
  %r9 = alloca i64, align 8
  %r10 = alloca i64, align 8
  %r11 = alloca i64, align 8
  %r12 = alloca i64, align 8
  %r13 = alloca i64, align 8
  %r14 = alloca i64, align 8
  %r15 = alloca i64, align 8
  %r16 = alloca i64, align 8
  %r17 = alloca i64, align 8
  %r18 = alloca i64, align 8
  %r19 = alloca i64, align 8
  %r20 = alloca i64, align 8
  %r21 = alloca i64, align 8
  %r22 = alloca i64, align 8
  %r23 = alloca i64, align 8
  %r24 = alloca i64, align 8
  %r25 = alloca i64, align 8
  %r26 = alloca i64, align 8
  %r27 = alloca i64, align 8
  %r28 = alloca i64, align 8
  %r29 = alloca i64, align 8
  %r30 = alloca i64, align 8
  %r31 = alloca i64, align 8
  %r32 = alloca i64, align 8
  %r33 = alloca i64, align 8
  %r34 = alloca i64, align 8
  %r35 = alloca i64, align 8
  %r36 = alloca i64, align 8
  %r37 = alloca i64, align 8
  %r38 = alloca i64, align 8
  %r39 = alloca i64, align 8
  %r40 = alloca i64, align 8
  %r41 = alloca i64, align 8
  %r42 = alloca i64, align 8
  %r43 = alloca i64, align 8
  %r44 = alloca i64, align 8
  %r45 = alloca i64, align 8
  %r46 = alloca i64, align 8
  %r47 = alloca i64, align 8
  %r48 = alloca i64, align 8
  %r49 = alloca i64, align 8
  %r50 = alloca i64, align 8
  %r51 = alloca i64, align 8
  %r52 = alloca i64, align 8
  %r53 = alloca i64, align 8
  store i64 %arg0, ptr %r0, align 8
  store i64 0, ptr %r1, align 8
  %v0 = load i64, ptr %r1, align 8
  store i64 %v0, ptr %r2, align 8
  store i64 0, ptr %r3, align 8
  %v1 = load i64, ptr %r3, align 8
  store i64 %v1, ptr %r4, align 8
  store i64 0, ptr %r5, align 8
  %v2 = load i64, ptr %r5, align 8
  store i64 %v2, ptr %r6, align 8
  br label %L0
L0:
  %v3 = load i64, ptr %r6, align 8
  %v4 = load i64, ptr %r0, align 8
  %v5 = icmp ult i64 %v3, %v4
  %v6 = zext i1 %v5 to i64
  store i64 %v6, ptr %r7, align 8
  %v7 = load i64, ptr %r7, align 8
  %v8 = icmp eq i64 %v7, 0
  br i1 %v8, label %L1, label %v9
v9:
  store i64 40, ptr %r8, align 8
  %v10 = load i64, ptr %r6, align 8
  %v11 = load i64, ptr %r8, align 8
  %v12 = mul i64 %v10, %v11
  store i64 %v12, ptr %r9, align 8
  %v13 = load i64, ptr %r9, align 8
  %v14 = icmp ugt i64 %v13, %size
  %v15 = sub i64 %size, %v13
  %v16 = icmp ugt i64 8, %v15
  br i1 %v14, label %range_error, label %v17, !prof !0
v17:
  br i1 %v16, label %range_error, label %v18, !prof !0
v18:
  %v19 = getelementptr i8, ptr %mem, i64 %v13
  %v20 = load i64, ptr %v19, align 1
  store i64 %v20, ptr %r10, align 8
  %v21 = load i64, ptr %r10, align 8
  store i64 %v21, ptr %r11, align 8
  store i64 3, ptr %r12, align 8
  %v22 = load i64, ptr %r10, align 8
  %v23 = load i64, ptr %r12, align 8
  %v24 = icmp eq i64 %v22, %v23
  %v25 = zext i1 %v24 to i64
  store i64 %v25, ptr %r13, align 8
  %v26 = load i64, ptr %r13, align 8
  %v27 = icmp eq i64 %v26, 0
  br i1 %v27, label %L2, label %v28
v28:
  store i64 1, ptr %r14, align 8
  %v29 = load i64, ptr %r14, align 8
  %v30 = load i64, ptr %r6, align 8
  %v31 = and i64 %v30, 63
  %v32 = shl i64 %v29, %v31
  store i64 %v32, ptr %r15, align 8
  %v33 = load i64, ptr %r4, align 8
  %v34 = load i64, ptr %r15, align 8
  %v35 = or i64 %v33, %v34
  store i64 %v35, ptr %r16, align 8
  %v36 = load i64, ptr %r16, align 8
  store i64 %v36, ptr %r4, align 8
  br label %L2
L2:
  store i64 4, ptr %r17, align 8
  %v37 = load i64, ptr %r11, align 8
  %v38 = load i64, ptr %r17, align 8
  %v39 = icmp eq i64 %v37, %v38
  %v40 = zext i1 %v39 to i64
  store i64 %v40, ptr %r18, align 8
  %v41 = load i64, ptr %r18, align 8
  %v42 = icmp eq i64 %v41, 0
  br i1 %v42, label %L3, label %v43
v43:
  store i64 1, ptr %r19, align 8
  %v44 = load i64, ptr %r19, align 8
  %v45 = load i64, ptr %r6, align 8
  %v46 = and i64 %v45, 63
  %v47 = shl i64 %v44, %v46
  store i64 %v47, ptr %r20, align 8
  %v48 = load i64, ptr %r4, align 8
  %v49 = load i64, ptr %r20, align 8
  %v50 = or i64 %v48, %v49
  store i64 %v50, ptr %r21, align 8
  %v51 = load i64, ptr %r21, align 8
  store i64 %v51, ptr %r4, align 8
  br label %L3
L3:
  store i64 1, ptr %r22, align 8
  %v52 = load i64, ptr %r6, align 8
  %v53 = load i64, ptr %r22, align 8
  %v54 = add i64 %v52, %v53
  store i64 %v54, ptr %r23, align 8
  %v55 = load i64, ptr %r23, align 8
  store i64 %v55, ptr %r6, align 8
  br label %L0
L1:
  store i64 0, ptr %r24, align 8
  %v56 = load i64, ptr %r24, align 8
  store i64 %v56, ptr %r25, align 8
  br label %L4
L4:
  %v57 = load i64, ptr %r25, align 8
  %v58 = load i64, ptr %r0, align 8
  %v59 = icmp ult i64 %v57, %v58
  %v60 = zext i1 %v59 to i64
  store i64 %v60, ptr %r26, align 8
  %v61 = load i64, ptr %r26, align 8
  %v62 = icmp eq i64 %v61, 0
  br i1 %v62, label %L5, label %v63
v63:
  store i64 0, ptr %r27, align 8
  %v64 = load i64, ptr %r27, align 8
  store i64 %v64, ptr %r6, align 8
  br label %L6
L6:
  %v65 = load i64, ptr %r6, align 8
  %v66 = load i64, ptr %r0, align 8
  %v67 = icmp ult i64 %v65, %v66
  %v68 = zext i1 %v67 to i64
  store i64 %v68, ptr %r28, align 8
  %v69 = load i64, ptr %r28, align 8
  %v70 = icmp eq i64 %v69, 0
  br i1 %v70, label %L7, label %v71
v71:
  store i64 40, ptr %r29, align 8
  %v72 = load i64, ptr %r6, align 8
  %v73 = load i64, ptr %r29, align 8
  %v74 = mul i64 %v72, %v73
  store i64 %v74, ptr %r30, align 8
  %v75 = load i64, ptr %r30, align 8
  %v76 = icmp ugt i64 %v75, %size
  %v77 = sub i64 %size, %v75
  %v78 = icmp ugt i64 8, %v77
  br i1 %v76, label %range_error, label %v79, !prof !0
v79:
  br i1 %v78, label %range_error, label %v80, !prof !0
v80:
  %v81 = getelementptr i8, ptr %mem, i64 %v75
  %v82 = load i64, ptr %v81, align 1
  store i64 %v82, ptr %r31, align 8
  store i64 0, ptr %r32, align 8
  %v83 = load i64, ptr %r31, align 8
  %v84 = load i64, ptr %r32, align 8
  %v85 = icmp eq i64 %v83, %v84
  %v86 = zext i1 %v85 to i64
  store i64 %v86, ptr %r33, align 8
  %v87 = load i64, ptr %r33, align 8
  %v88 = icmp eq i64 %v87, 0
  br i1 %v88, label %L8, label %v89
v89:
  store i64 40, ptr %r34, align 8
  %v90 = load i64, ptr %r6, align 8
  %v91 = load i64, ptr %r34, align 8
  %v92 = mul i64 %v90, %v91
  store i64 %v92, ptr %r35, align 8
  store i64 8, ptr %r36, align 8
  %v93 = load i64, ptr %r35, align 8
  %v94 = load i64, ptr %r36, align 8
  %v95 = add i64 %v93, %v94
  store i64 %v95, ptr %r37, align 8
  %v96 = load i64, ptr %r37, align 8
  %v97 = icmp ugt i64 %v96, %size
  %v98 = sub i64 %size, %v96
  %v99 = icmp ugt i64 8, %v98
  br i1 %v97, label %range_error, label %v100, !prof !0
v100:
  br i1 %v99, label %range_error, label %v101, !prof !0
v101:
  %v102 = getelementptr i8, ptr %mem, i64 %v96
  %v103 = load i64, ptr %v102, align 1
  store i64 %v103, ptr %r38, align 8
  %v104 = load i64, ptr %r38, align 8
  %v105 = load i64, ptr %r4, align 8
  %v106 = and i64 %v104, %v105
  store i64 %v106, ptr %r39, align 8
  store i64 0, ptr %r40, align 8
  %v107 = load i64, ptr %r39, align 8
  %v108 = load i64, ptr %r40, align 8
  %v109 = icmp ne i64 %v107, %v108
  %v110 = zext i1 %v109 to i64
  store i64 %v110, ptr %r41, align 8
  %v111 = load i64, ptr %r41, align 8
  %v112 = icmp eq i64 %v111, 0
  br i1 %v112, label %L9, label %v113
v113:
  store i64 40, ptr %r42, align 8
  %v114 = load i64, ptr %r6, align 8
  %v115 = load i64, ptr %r42, align 8
  %v116 = mul i64 %v114, %v115
  store i64 %v116, ptr %r43, align 8
  store i64 4, ptr %r44, align 8
  %v117 = load i64, ptr %r43, align 8
  %v118 = load i64, ptr %r44, align 8
  %v119 = icmp ugt i64 %v117, %size
  %v120 = sub i64 %size, %v117
  %v121 = icmp ugt i64 8, %v120
  br i1 %v119, label %range_error, label %v122, !prof !0
v122:
  br i1 %v121, label %range_error, label %v123, !prof !0
v123:
  %v124 = getelementptr i8, ptr %mem, i64 %v117
  store i64 %v118, ptr %v124, align 1
  store i64 1, ptr %r45, align 8
  %v125 = load i64, ptr %r45, align 8
  %v126 = load i64, ptr %r6, align 8
  %v127 = and i64 %v126, 63
  %v128 = shl i64 %v125, %v127
  store i64 %v128, ptr %r46, align 8
  %v129 = load i64, ptr %r4, align 8
  %v130 = load i64, ptr %r46, align 8
  %v131 = or i64 %v129, %v130
  store i64 %v131, ptr %r47, align 8
  %v132 = load i64, ptr %r47, align 8
  store i64 %v132, ptr %r4, align 8
  store i64 1, ptr %r48, align 8
  %v133 = load i64, ptr %r2, align 8
  %v134 = load i64, ptr %r48, align 8
  %v135 = add i64 %v133, %v134
  store i64 %v135, ptr %r49, align 8
  %v136 = load i64, ptr %r49, align 8
  store i64 %v136, ptr %r2, align 8
  br label %L9
L9:
  br label %L8
L8:
  store i64 1, ptr %r50, align 8
  %v137 = load i64, ptr %r6, align 8
  %v138 = load i64, ptr %r50, align 8
  %v139 = add i64 %v137, %v138
  store i64 %v139, ptr %r51, align 8
  %v140 = load i64, ptr %r51, align 8
  store i64 %v140, ptr %r6, align 8
  br label %L6
L7:
  store i64 1, ptr %r52, align 8
  %v141 = load i64, ptr %r25, align 8
  %v142 = load i64, ptr %r52, align 8
  %v143 = add i64 %v141, %v142
  store i64 %v143, ptr %r53, align 8
  %v144 = load i64, ptr %r53, align 8
  store i64 %v144, ptr %r25, align 8
  br label %L4
L5:
  %v145 = load i64, ptr %r2, align 8
  ret i64 %v145
range_error:
  store i64 1, ptr %err, align 1
  ret i64 0
division_error:
  store i64 2, ptr %err, align 1
  ret i64 0
propagate:
  ret i64 0
}

define i64 @mx_claim(ptr %mem, i64 %size, ptr %err, i64 %arg0, i64 %arg1) {
entry:
  %r0 = alloca i64, align 8
  %r1 = alloca i64, align 8
  %r2 = alloca i64, align 8
  %r3 = alloca i64, align 8
  %r4 = alloca i64, align 8
  %r5 = alloca i64, align 8
  %r6 = alloca i64, align 8
  %r7 = alloca i64, align 8
  %r8 = alloca i64, align 8
  %r9 = alloca i64, align 8
  %r10 = alloca i64, align 8
  %r11 = alloca i64, align 8
  %r12 = alloca i64, align 8
  %r13 = alloca i64, align 8
  %r14 = alloca i64, align 8
  %r15 = alloca i64, align 8
  %r16 = alloca i64, align 8
  %r17 = alloca i64, align 8
  %r18 = alloca i64, align 8
  %r19 = alloca i64, align 8
  %r20 = alloca i64, align 8
  %r21 = alloca i64, align 8
  %r22 = alloca i64, align 8
  %r23 = alloca i64, align 8
  %r24 = alloca i64, align 8
  %r25 = alloca i64, align 8
  %r26 = alloca i64, align 8
  %r27 = alloca i64, align 8
  %r28 = alloca i64, align 8
  %r29 = alloca i64, align 8
  %r30 = alloca i64, align 8
  %r31 = alloca i64, align 8
  %r32 = alloca i64, align 8
  %r33 = alloca i64, align 8
  %r34 = alloca i64, align 8
  %r35 = alloca i64, align 8
  %r36 = alloca i64, align 8
  %r37 = alloca i64, align 8
  %r38 = alloca i64, align 8
  %r39 = alloca i64, align 8
  %r40 = alloca i64, align 8
  %r41 = alloca i64, align 8
  %r42 = alloca i64, align 8
  %r43 = alloca i64, align 8
  %r44 = alloca i64, align 8
  %r45 = alloca i64, align 8
  %r46 = alloca i64, align 8
  %r47 = alloca i64, align 8
  %r48 = alloca i64, align 8
  %r49 = alloca i64, align 8
  %r50 = alloca i64, align 8
  %r51 = alloca i64, align 8
  %r52 = alloca i64, align 8
  %r53 = alloca i64, align 8
  %r54 = alloca i64, align 8
  %r55 = alloca i64, align 8
  %r56 = alloca i64, align 8
  %r57 = alloca i64, align 8
  %r58 = alloca i64, align 8
  %r59 = alloca i64, align 8
  %r60 = alloca i64, align 8
  %r61 = alloca i64, align 8
  %r62 = alloca i64, align 8
  %r63 = alloca i64, align 8
  %r64 = alloca i64, align 8
  %r65 = alloca i64, align 8
  %r66 = alloca i64, align 8
  %r67 = alloca i64, align 8
  %r68 = alloca i64, align 8
  %r69 = alloca i64, align 8
  %r70 = alloca i64, align 8
  %r71 = alloca i64, align 8
  %r72 = alloca i64, align 8
  %r73 = alloca i64, align 8
  %r74 = alloca i64, align 8
  %r75 = alloca i64, align 8
  %r76 = alloca i64, align 8
  %r77 = alloca i64, align 8
  %r78 = alloca i64, align 8
  %r79 = alloca i64, align 8
  %r80 = alloca i64, align 8
  %r81 = alloca i64, align 8
  %r82 = alloca i64, align 8
  %r83 = alloca i64, align 8
  %r84 = alloca i64, align 8
  %r85 = alloca i64, align 8
  %r86 = alloca i64, align 8
  store i64 %arg0, ptr %r0, align 8
  store i64 %arg1, ptr %r1, align 8
  store i64 0, ptr %r2, align 8
  %v0 = load i64, ptr %r1, align 8
  %v1 = load i64, ptr %r2, align 8
  %v2 = icmp eq i64 %v0, %v1
  %v3 = zext i1 %v2 to i64
  store i64 %v3, ptr %r3, align 8
  %v4 = load i64, ptr %r3, align 8
  %v5 = icmp eq i64 %v4, 0
  br i1 %v5, label %L0, label %v6
v6:
  store i64 0, ptr %r4, align 8
  %v7 = load i64, ptr %r4, align 8
  ret i64 %v7
L0:
  store i64 4, ptr %r5, align 8
  %v8 = load i64, ptr %r1, align 8
  %v9 = load i64, ptr %r5, align 8
  %v10 = icmp ugt i64 %v8, %v9
  %v11 = zext i1 %v10 to i64
  store i64 %v11, ptr %r6, align 8
  %v12 = load i64, ptr %r6, align 8
  %v13 = icmp eq i64 %v12, 0
  br i1 %v13, label %L1, label %v14
v14:
  store i64 0, ptr %r7, align 8
  %v15 = load i64, ptr %r7, align 8
  ret i64 %v15
L1:
  store i64 0, ptr %r8, align 8
  %v16 = load i64, ptr %r8, align 8
  store i64 %v16, ptr %r9, align 8
  store i64 0, ptr %r10, align 8
  %v17 = load i64, ptr %r10, align 8
  store i64 %v17, ptr %r11, align 8
  store i64 0, ptr %r12, align 8
  %v18 = load i64, ptr %r12, align 8
  store i64 %v18, ptr %r13, align 8
  store i64 0, ptr %r14, align 8
  %v19 = load i64, ptr %r14, align 8
  store i64 %v19, ptr %r15, align 8
  br label %L2
L2:
  %v20 = load i64, ptr %r15, align 8
  %v21 = load i64, ptr %r0, align 8
  %v22 = icmp ult i64 %v20, %v21
  %v23 = zext i1 %v22 to i64
  store i64 %v23, ptr %r16, align 8
  %v24 = load i64, ptr %r16, align 8
  %v25 = icmp eq i64 %v24, 0
  br i1 %v25, label %L3, label %v26
v26:
  store i64 40, ptr %r17, align 8
  %v27 = load i64, ptr %r15, align 8
  %v28 = load i64, ptr %r17, align 8
  %v29 = mul i64 %v27, %v28
  store i64 %v29, ptr %r18, align 8
  %v30 = load i64, ptr %r18, align 8
  %v31 = icmp ugt i64 %v30, %size
  %v32 = sub i64 %size, %v30
  %v33 = icmp ugt i64 8, %v32
  br i1 %v31, label %range_error, label %v34, !prof !0
v34:
  br i1 %v33, label %range_error, label %v35, !prof !0
v35:
  %v36 = getelementptr i8, ptr %mem, i64 %v30
  %v37 = load i64, ptr %v36, align 1
  store i64 %v37, ptr %r19, align 8
  %v38 = load i64, ptr %r19, align 8
  store i64 %v38, ptr %r20, align 8
  store i64 2, ptr %r21, align 8
  %v39 = load i64, ptr %r19, align 8
  %v40 = load i64, ptr %r21, align 8
  %v41 = icmp eq i64 %v39, %v40
  %v42 = zext i1 %v41 to i64
  store i64 %v42, ptr %r22, align 8
  %v43 = load i64, ptr %r22, align 8
  %v44 = icmp eq i64 %v43, 0
  br i1 %v44, label %L4, label %v45
v45:
  store i64 1, ptr %r23, align 8
  %v46 = load i64, ptr %r23, align 8
  %v47 = load i64, ptr %r15, align 8
  %v48 = and i64 %v47, 63
  %v49 = shl i64 %v46, %v48
  store i64 %v49, ptr %r24, align 8
  %v50 = load i64, ptr %r9, align 8
  %v51 = load i64, ptr %r24, align 8
  %v52 = or i64 %v50, %v51
  store i64 %v52, ptr %r25, align 8
  %v53 = load i64, ptr %r25, align 8
  store i64 %v53, ptr %r9, align 8
  br label %L4
L4:
  store i64 1, ptr %r26, align 8
  %v54 = load i64, ptr %r20, align 8
  %v55 = load i64, ptr %r26, align 8
  %v56 = icmp eq i64 %v54, %v55
  %v57 = zext i1 %v56 to i64
  store i64 %v57, ptr %r27, align 8
  %v58 = load i64, ptr %r27, align 8
  %v59 = icmp eq i64 %v58, 0
  br i1 %v59, label %L5, label %v60
v60:
  store i64 40, ptr %r28, align 8
  %v61 = load i64, ptr %r15, align 8
  %v62 = load i64, ptr %r28, align 8
  %v63 = mul i64 %v61, %v62
  store i64 %v63, ptr %r29, align 8
  store i64 32, ptr %r30, align 8
  %v64 = load i64, ptr %r29, align 8
  %v65 = load i64, ptr %r30, align 8
  %v66 = add i64 %v64, %v65
  store i64 %v66, ptr %r31, align 8
  %v67 = load i64, ptr %r31, align 8
  %v68 = icmp ugt i64 %v67, %size
  %v69 = sub i64 %size, %v67
  %v70 = icmp ugt i64 8, %v69
  br i1 %v68, label %range_error, label %v71, !prof !0
v71:
  br i1 %v70, label %range_error, label %v72, !prof !0
v72:
  %v73 = getelementptr i8, ptr %mem, i64 %v67
  %v74 = load i64, ptr %v73, align 1
  store i64 %v74, ptr %r32, align 8
  %v75 = load i64, ptr %r32, align 8
  %v76 = load i64, ptr %r1, align 8
  %v77 = icmp eq i64 %v75, %v76
  %v78 = zext i1 %v77 to i64
  store i64 %v78, ptr %r33, align 8
  %v79 = load i64, ptr %r33, align 8
  %v80 = icmp eq i64 %v79, 0
  br i1 %v80, label %L6, label %v81
v81:
  store i64 0, ptr %r34, align 8
  %v82 = load i64, ptr %r34, align 8
  ret i64 %v82
L6:
  store i64 40, ptr %r35, align 8
  %v83 = load i64, ptr %r15, align 8
  %v84 = load i64, ptr %r35, align 8
  %v85 = mul i64 %v83, %v84
  store i64 %v85, ptr %r36, align 8
  store i64 16, ptr %r37, align 8
  %v86 = load i64, ptr %r36, align 8
  %v87 = load i64, ptr %r37, align 8
  %v88 = add i64 %v86, %v87
  store i64 %v88, ptr %r38, align 8
  %v89 = load i64, ptr %r38, align 8
  %v90 = icmp ugt i64 %v89, %size
  %v91 = sub i64 %size, %v89
  %v92 = icmp ugt i64 8, %v91
  br i1 %v90, label %range_error, label %v93, !prof !0
v93:
  br i1 %v92, label %range_error, label %v94, !prof !0
v94:
  %v95 = getelementptr i8, ptr %mem, i64 %v89
  %v96 = load i64, ptr %v95, align 1
  store i64 %v96, ptr %r39, align 8
  %v97 = load i64, ptr %r11, align 8
  %v98 = load i64, ptr %r39, align 8
  %v99 = or i64 %v97, %v98
  store i64 %v99, ptr %r40, align 8
  %v100 = load i64, ptr %r40, align 8
  store i64 %v100, ptr %r11, align 8
  store i64 40, ptr %r41, align 8
  %v101 = load i64, ptr %r15, align 8
  %v102 = load i64, ptr %r41, align 8
  %v103 = mul i64 %v101, %v102
  store i64 %v103, ptr %r42, align 8
  store i64 24, ptr %r43, align 8
  %v104 = load i64, ptr %r42, align 8
  %v105 = load i64, ptr %r43, align 8
  %v106 = add i64 %v104, %v105
  store i64 %v106, ptr %r44, align 8
  %v107 = load i64, ptr %r44, align 8
  %v108 = icmp ugt i64 %v107, %size
  %v109 = sub i64 %size, %v107
  %v110 = icmp ugt i64 8, %v109
  br i1 %v108, label %range_error, label %v111, !prof !0
v111:
  br i1 %v110, label %range_error, label %v112, !prof !0
v112:
  %v113 = getelementptr i8, ptr %mem, i64 %v107
  %v114 = load i64, ptr %v113, align 1
  store i64 %v114, ptr %r45, align 8
  %v115 = load i64, ptr %r13, align 8
  %v116 = load i64, ptr %r45, align 8
  %v117 = or i64 %v115, %v116
  store i64 %v117, ptr %r46, align 8
  %v118 = load i64, ptr %r46, align 8
  store i64 %v118, ptr %r13, align 8
  br label %L5
L5:
  store i64 1, ptr %r47, align 8
  %v119 = load i64, ptr %r15, align 8
  %v120 = load i64, ptr %r47, align 8
  %v121 = add i64 %v119, %v120
  store i64 %v121, ptr %r48, align 8
  %v122 = load i64, ptr %r48, align 8
  store i64 %v122, ptr %r15, align 8
  br label %L2
L3:
  store i64 0, ptr %r49, align 8
  %v123 = load i64, ptr %r49, align 8
  store i64 %v123, ptr %r15, align 8
  br label %L7
L7:
  %v124 = load i64, ptr %r15, align 8
  %v125 = load i64, ptr %r0, align 8
  %v126 = icmp ult i64 %v124, %v125
  %v127 = zext i1 %v126 to i64
  store i64 %v127, ptr %r50, align 8
  %v128 = load i64, ptr %r50, align 8
  %v129 = icmp eq i64 %v128, 0
  br i1 %v129, label %L8, label %v130
v130:
  store i64 40, ptr %r51, align 8
  %v131 = load i64, ptr %r15, align 8
  %v132 = load i64, ptr %r51, align 8
  %v133 = mul i64 %v131, %v132
  store i64 %v133, ptr %r52, align 8
  %v134 = load i64, ptr %r52, align 8
  store i64 %v134, ptr %r53, align 8
  %v135 = load i64, ptr %r52, align 8
  %v136 = icmp ugt i64 %v135, %size
  %v137 = sub i64 %size, %v135
  %v138 = icmp ugt i64 8, %v137
  br i1 %v136, label %range_error, label %v139, !prof !0
v139:
  br i1 %v138, label %range_error, label %v140, !prof !0
v140:
  %v141 = getelementptr i8, ptr %mem, i64 %v135
  %v142 = load i64, ptr %v141, align 1
  store i64 %v142, ptr %r54, align 8
  store i64 0, ptr %r55, align 8
  %v143 = load i64, ptr %r54, align 8
  %v144 = load i64, ptr %r55, align 8
  %v145 = icmp eq i64 %v143, %v144
  %v146 = zext i1 %v145 to i64
  store i64 %v146, ptr %r56, align 8
  %v147 = load i64, ptr %r56, align 8
  %v148 = icmp eq i64 %v147, 0
  br i1 %v148, label %L9, label %v149
v149:
  store i64 8, ptr %r57, align 8
  %v150 = load i64, ptr %r53, align 8
  %v151 = load i64, ptr %r57, align 8
  %v152 = add i64 %v150, %v151
  store i64 %v152, ptr %r58, align 8
  %v153 = load i64, ptr %r58, align 8
  %v154 = icmp ugt i64 %v153, %size
  %v155 = sub i64 %size, %v153
  %v156 = icmp ugt i64 8, %v155
  br i1 %v154, label %range_error, label %v157, !prof !0
v157:
  br i1 %v156, label %range_error, label %v158, !prof !0
v158:
  %v159 = getelementptr i8, ptr %mem, i64 %v153
  %v160 = load i64, ptr %v159, align 1
  store i64 %v160, ptr %r59, align 8
  %v161 = load i64, ptr %r9, align 8
  %v162 = xor i64 %v161, -1
  store i64 %v162, ptr %r60, align 8
  %v163 = load i64, ptr %r59, align 8
  %v164 = load i64, ptr %r60, align 8
  %v165 = and i64 %v163, %v164
  store i64 %v165, ptr %r61, align 8
  store i64 0, ptr %r62, align 8
  %v166 = load i64, ptr %r61, align 8
  %v167 = load i64, ptr %r62, align 8
  %v168 = icmp eq i64 %v166, %v167
  %v169 = zext i1 %v168 to i64
  store i64 %v169, ptr %r63, align 8
  %v170 = load i64, ptr %r63, align 8
  %v171 = icmp eq i64 %v170, 0
  br i1 %v171, label %L10, label %v172
v172:
  store i64 16, ptr %r64, align 8
  %v173 = load i64, ptr %r53, align 8
  %v174 = load i64, ptr %r64, align 8
  %v175 = add i64 %v173, %v174
  store i64 %v175, ptr %r65, align 8
  %v176 = load i64, ptr %r65, align 8
  %v177 = icmp ugt i64 %v176, %size
  %v178 = sub i64 %size, %v176
  %v179 = icmp ugt i64 8, %v178
  br i1 %v177, label %range_error, label %v180, !prof !0
v180:
  br i1 %v179, label %range_error, label %v181, !prof !0
v181:
  %v182 = getelementptr i8, ptr %mem, i64 %v176
  %v183 = load i64, ptr %v182, align 1
  store i64 %v183, ptr %r66, align 8
  store i64 24, ptr %r68, align 8
  %v184 = load i64, ptr %r53, align 8
  %v185 = load i64, ptr %r68, align 8
  %v186 = add i64 %v184, %v185
  store i64 %v186, ptr %r69, align 8
  %v187 = load i64, ptr %r69, align 8
  %v188 = icmp ugt i64 %v187, %size
  %v189 = sub i64 %size, %v187
  %v190 = icmp ugt i64 8, %v189
  br i1 %v188, label %range_error, label %v191, !prof !0
v191:
  br i1 %v190, label %range_error, label %v192, !prof !0
v192:
  %v193 = getelementptr i8, ptr %mem, i64 %v187
  %v194 = load i64, ptr %v193, align 1
  store i64 %v194, ptr %r70, align 8
  %v195 = load i64, ptr %r70, align 8
  store i64 %v195, ptr %r71, align 8
  %v196 = load i64, ptr %r66, align 8
  %v197 = load i64, ptr %r13, align 8
  %v198 = and i64 %v196, %v197
  store i64 %v198, ptr %r72, align 8
  store i64 0, ptr %r73, align 8
  %v199 = load i64, ptr %r72, align 8
  %v200 = load i64, ptr %r73, align 8
  %v201 = icmp eq i64 %v199, %v200
  %v202 = zext i1 %v201 to i64
  store i64 %v202, ptr %r74, align 8
  %v203 = load i64, ptr %r74, align 8
  %v204 = icmp eq i64 %v203, 0
  br i1 %v204, label %L11, label %v205
v205:
  %v206 = load i64, ptr %r11, align 8
  %v207 = load i64, ptr %r13, align 8
  %v208 = or i64 %v206, %v207
  store i64 %v208, ptr %r75, align 8
  %v209 = load i64, ptr %r71, align 8
  %v210 = load i64, ptr %r75, align 8
  %v211 = and i64 %v209, %v210
  store i64 %v211, ptr %r76, align 8
  store i64 0, ptr %r77, align 8
  %v212 = load i64, ptr %r76, align 8
  %v213 = load i64, ptr %r77, align 8
  %v214 = icmp eq i64 %v212, %v213
  %v215 = zext i1 %v214 to i64
  store i64 %v215, ptr %r78, align 8
  %v216 = load i64, ptr %r78, align 8
  %v217 = icmp eq i64 %v216, 0
  br i1 %v217, label %L12, label %v218
v218:
  store i64 1, ptr %r79, align 8
  %v219 = load i64, ptr %r53, align 8
  %v220 = load i64, ptr %r79, align 8
  %v221 = icmp ugt i64 %v219, %size
  %v222 = sub i64 %size, %v219
  %v223 = icmp ugt i64 8, %v222
  br i1 %v221, label %range_error, label %v224, !prof !0
v224:
  br i1 %v223, label %range_error, label %v225, !prof !0
v225:
  %v226 = getelementptr i8, ptr %mem, i64 %v219
  store i64 %v220, ptr %v226, align 1
  store i64 32, ptr %r80, align 8
  %v227 = load i64, ptr %r53, align 8
  %v228 = load i64, ptr %r80, align 8
  %v229 = add i64 %v227, %v228
  store i64 %v229, ptr %r81, align 8
  %v230 = load i64, ptr %r81, align 8
  %v231 = load i64, ptr %r1, align 8
  %v232 = icmp ugt i64 %v230, %size
  %v233 = sub i64 %size, %v230
  %v234 = icmp ugt i64 8, %v233
  br i1 %v232, label %range_error, label %v235, !prof !0
v235:
  br i1 %v234, label %range_error, label %v236, !prof !0
v236:
  %v237 = getelementptr i8, ptr %mem, i64 %v230
  store i64 %v231, ptr %v237, align 1
  %v238 = load i64, ptr %r15, align 8
  %v239 = load i64, ptr %r79, align 8
  %v240 = add i64 %v238, %v239
  store i64 %v240, ptr %r83, align 8
  %v241 = load i64, ptr %r83, align 8
  ret i64 %v241
L12:
  br label %L11
L11:
  br label %L10
L10:
  br label %L9
L9:
  store i64 1, ptr %r84, align 8
  %v242 = load i64, ptr %r15, align 8
  %v243 = load i64, ptr %r84, align 8
  %v244 = add i64 %v242, %v243
  store i64 %v244, ptr %r85, align 8
  %v245 = load i64, ptr %r85, align 8
  store i64 %v245, ptr %r15, align 8
  br label %L7
L8:
  store i64 0, ptr %r86, align 8
  %v246 = load i64, ptr %r86, align 8
  ret i64 %v246
range_error:
  store i64 1, ptr %err, align 1
  ret i64 0
division_error:
  store i64 2, ptr %err, align 1
  ret i64 0
propagate:
  ret i64 0
}

define i64 @mx_finish(ptr %mem, i64 %size, ptr %err, i64 %arg0, i64 %arg1, i64 %arg2, i64 %arg3) {
entry:
  %r0 = alloca i64, align 8
  %r1 = alloca i64, align 8
  %r2 = alloca i64, align 8
  %r3 = alloca i64, align 8
  %r4 = alloca i64, align 8
  %r5 = alloca i64, align 8
  %r6 = alloca i64, align 8
  %r7 = alloca i64, align 8
  %r8 = alloca i64, align 8
  %r9 = alloca i64, align 8
  %r10 = alloca i64, align 8
  %r11 = alloca i64, align 8
  %r12 = alloca i64, align 8
  %r13 = alloca i64, align 8
  %r14 = alloca i64, align 8
  %r15 = alloca i64, align 8
  %r16 = alloca i64, align 8
  %r17 = alloca i64, align 8
  %r18 = alloca i64, align 8
  %r19 = alloca i64, align 8
  %r20 = alloca i64, align 8
  %r21 = alloca i64, align 8
  %r22 = alloca i64, align 8
  store i64 %arg0, ptr %r0, align 8
  store i64 %arg1, ptr %r1, align 8
  store i64 %arg2, ptr %r2, align 8
  store i64 %arg3, ptr %r3, align 8
  %v0 = load i64, ptr %r1, align 8
  %v1 = load i64, ptr %r0, align 8
  %v2 = icmp uge i64 %v0, %v1
  %v3 = zext i1 %v2 to i64
  store i64 %v3, ptr %r4, align 8
  %v4 = load i64, ptr %r4, align 8
  %v5 = icmp eq i64 %v4, 0
  br i1 %v5, label %L0, label %v6
v6:
  store i64 0, ptr %r5, align 8
  %v7 = load i64, ptr %r5, align 8
  ret i64 %v7
L0:
  store i64 40, ptr %r6, align 8
  %v8 = load i64, ptr %r1, align 8
  %v9 = load i64, ptr %r6, align 8
  %v10 = mul i64 %v8, %v9
  store i64 %v10, ptr %r7, align 8
  %v11 = load i64, ptr %r7, align 8
  store i64 %v11, ptr %r8, align 8
  %v12 = load i64, ptr %r7, align 8
  %v13 = icmp ugt i64 %v12, %size
  %v14 = sub i64 %size, %v12
  %v15 = icmp ugt i64 8, %v14
  br i1 %v13, label %range_error, label %v16, !prof !0
v16:
  br i1 %v15, label %range_error, label %v17, !prof !0
v17:
  %v18 = getelementptr i8, ptr %mem, i64 %v12
  %v19 = load i64, ptr %v18, align 1
  store i64 %v19, ptr %r9, align 8
  store i64 1, ptr %r10, align 8
  %v20 = load i64, ptr %r9, align 8
  %v21 = load i64, ptr %r10, align 8
  %v22 = icmp ne i64 %v20, %v21
  %v23 = zext i1 %v22 to i64
  store i64 %v23, ptr %r11, align 8
  %v24 = load i64, ptr %r11, align 8
  %v25 = icmp eq i64 %v24, 0
  br i1 %v25, label %L1, label %v26
v26:
  store i64 0, ptr %r12, align 8
  %v27 = load i64, ptr %r12, align 8
  ret i64 %v27
L1:
  store i64 32, ptr %r13, align 8
  %v28 = load i64, ptr %r8, align 8
  %v29 = load i64, ptr %r13, align 8
  %v30 = add i64 %v28, %v29
  store i64 %v30, ptr %r14, align 8
  %v31 = load i64, ptr %r14, align 8
  %v32 = icmp ugt i64 %v31, %size
  %v33 = sub i64 %size, %v31
  %v34 = icmp ugt i64 8, %v33
  br i1 %v32, label %range_error, label %v35, !prof !0
v35:
  br i1 %v34, label %range_error, label %v36, !prof !0
v36:
  %v37 = getelementptr i8, ptr %mem, i64 %v31
  %v38 = load i64, ptr %v37, align 1
  store i64 %v38, ptr %r15, align 8
  %v39 = load i64, ptr %r15, align 8
  %v40 = load i64, ptr %r2, align 8
  %v41 = icmp ne i64 %v39, %v40
  %v42 = zext i1 %v41 to i64
  store i64 %v42, ptr %r16, align 8
  %v43 = load i64, ptr %r16, align 8
  %v44 = icmp eq i64 %v43, 0
  br i1 %v44, label %L2, label %v45
v45:
  store i64 0, ptr %r17, align 8
  %v46 = load i64, ptr %r17, align 8
  ret i64 %v46
L2:
  store i64 1, ptr %r18, align 8
  %v47 = load i64, ptr %r3, align 8
  %v48 = load i64, ptr %r18, align 8
  %v49 = icmp eq i64 %v47, %v48
  %v50 = zext i1 %v49 to i64
  store i64 %v50, ptr %r19, align 8
  %v51 = load i64, ptr %r19, align 8
  %v52 = icmp eq i64 %v51, 0
  br i1 %v52, label %L3, label %v53
v53:
  store i64 2, ptr %r20, align 8
  %v54 = load i64, ptr %r8, align 8
  %v55 = load i64, ptr %r20, align 8
  %v56 = icmp ugt i64 %v54, %size
  %v57 = sub i64 %size, %v54
  %v58 = icmp ugt i64 8, %v57
  br i1 %v56, label %range_error, label %v59, !prof !0
v59:
  br i1 %v58, label %range_error, label %v60, !prof !0
v60:
  %v61 = getelementptr i8, ptr %mem, i64 %v54
  store i64 %v55, ptr %v61, align 1
  br label %L4
L3:
  store i64 3, ptr %r21, align 8
  %v62 = load i64, ptr %r8, align 8
  %v63 = load i64, ptr %r21, align 8
  %v64 = icmp ugt i64 %v62, %size
  %v65 = sub i64 %size, %v62
  %v66 = icmp ugt i64 8, %v65
  br i1 %v64, label %range_error, label %v67, !prof !0
v67:
  br i1 %v66, label %range_error, label %v68, !prof !0
v68:
  %v69 = getelementptr i8, ptr %mem, i64 %v62
  store i64 %v63, ptr %v69, align 1
  br label %L4
L4:
  store i64 1, ptr %r22, align 8
  %v70 = load i64, ptr %r22, align 8
  ret i64 %v70
range_error:
  store i64 1, ptr %err, align 1
  ret i64 0
division_error:
  store i64 2, ptr %err, align 1
  ret i64 0
propagate:
  ret i64 0
}

define i64 @mx_elapsed_ns(ptr %mem, i64 %size, ptr %err, i64 %arg0, i64 %arg1) {
entry:
  %r0 = alloca i64, align 8
  %r1 = alloca i64, align 8
  %r2 = alloca i64, align 8
  %r3 = alloca i64, align 8
  %r4 = alloca i64, align 8
  store i64 %arg0, ptr %r0, align 8
  store i64 %arg1, ptr %r1, align 8
  %v0 = load i64, ptr %r1, align 8
  %v1 = load i64, ptr %r0, align 8
  %v2 = icmp ult i64 %v0, %v1
  %v3 = zext i1 %v2 to i64
  store i64 %v3, ptr %r2, align 8
  %v4 = load i64, ptr %r2, align 8
  %v5 = icmp eq i64 %v4, 0
  br i1 %v5, label %L0, label %v6
v6:
  store i64 0, ptr %r3, align 8
  %v7 = load i64, ptr %r3, align 8
  ret i64 %v7
L0:
  %v8 = load i64, ptr %r1, align 8
  %v9 = load i64, ptr %r0, align 8
  %v10 = sub i64 %v8, %v9
  store i64 %v10, ptr %r4, align 8
  %v11 = load i64, ptr %r4, align 8
  ret i64 %v11
range_error:
  store i64 1, ptr %err, align 1
  ret i64 0
division_error:
  store i64 2, ptr %err, align 1
  ret i64 0
propagate:
  ret i64 0
}

define i64 @mx_equal_at(ptr %mem, i64 %size, ptr %err, i64 %arg0, i64 %arg1, i64 %arg2) {
entry:
  %r0 = alloca i64, align 8
  %r1 = alloca i64, align 8
  %r2 = alloca i64, align 8
  %r3 = alloca i64, align 8
  %r4 = alloca i64, align 8
  %r5 = alloca i64, align 8
  %r6 = alloca i64, align 8
  %r7 = alloca i64, align 8
  %r8 = alloca i64, align 8
  %r9 = alloca i64, align 8
  %r10 = alloca i64, align 8
  %r11 = alloca i64, align 8
  %r12 = alloca i64, align 8
  %r13 = alloca i64, align 8
  %r14 = alloca i64, align 8
  store i64 %arg0, ptr %r0, align 8
  store i64 %arg1, ptr %r1, align 8
  store i64 %arg2, ptr %r2, align 8
  store i64 0, ptr %r3, align 8
  %v0 = load i64, ptr %r3, align 8
  store i64 %v0, ptr %r4, align 8
  br label %L0
L0:
  %v1 = load i64, ptr %r4, align 8
  %v2 = load i64, ptr %r2, align 8
  %v3 = icmp ult i64 %v1, %v2
  %v4 = zext i1 %v3 to i64
  store i64 %v4, ptr %r5, align 8
  %v5 = load i64, ptr %r5, align 8
  %v6 = icmp eq i64 %v5, 0
  br i1 %v6, label %L1, label %v7
v7:
  %v8 = load i64, ptr %r0, align 8
  %v9 = load i64, ptr %r4, align 8
  %v10 = add i64 %v8, %v9
  store i64 %v10, ptr %r6, align 8
  %v11 = load i64, ptr %r6, align 8
  %v12 = icmp ugt i64 %v11, %size
  %v13 = sub i64 %size, %v11
  %v14 = icmp ugt i64 1, %v13
  br i1 %v12, label %range_error, label %v15, !prof !0
v15:
  br i1 %v14, label %range_error, label %v16, !prof !0
v16:
  %v17 = getelementptr i8, ptr %mem, i64 %v11
  %v18 = load i8, ptr %v17, align 1
  %v19 = zext i8 %v18 to i64
  store i64 %v19, ptr %r7, align 8
  %v20 = load i64, ptr %r1, align 8
  %v21 = load i64, ptr %r4, align 8
  %v22 = add i64 %v20, %v21
  store i64 %v22, ptr %r8, align 8
  %v23 = load i64, ptr %r8, align 8
  %v24 = icmp ugt i64 %v23, %size
  %v25 = sub i64 %size, %v23
  %v26 = icmp ugt i64 1, %v25
  br i1 %v24, label %range_error, label %v27, !prof !0
v27:
  br i1 %v26, label %range_error, label %v28, !prof !0
v28:
  %v29 = getelementptr i8, ptr %mem, i64 %v23
  %v30 = load i8, ptr %v29, align 1
  %v31 = zext i8 %v30 to i64
  store i64 %v31, ptr %r9, align 8
  %v32 = load i64, ptr %r7, align 8
  %v33 = load i64, ptr %r9, align 8
  %v34 = icmp ne i64 %v32, %v33
  %v35 = zext i1 %v34 to i64
  store i64 %v35, ptr %r10, align 8
  %v36 = load i64, ptr %r10, align 8
  %v37 = icmp eq i64 %v36, 0
  br i1 %v37, label %L2, label %v38
v38:
  store i64 0, ptr %r11, align 8
  %v39 = load i64, ptr %r11, align 8
  ret i64 %v39
L2:
  store i64 1, ptr %r12, align 8
  %v40 = load i64, ptr %r4, align 8
  %v41 = load i64, ptr %r12, align 8
  %v42 = add i64 %v40, %v41
  store i64 %v42, ptr %r13, align 8
  %v43 = load i64, ptr %r13, align 8
  store i64 %v43, ptr %r4, align 8
  br label %L0
L1:
  store i64 1, ptr %r14, align 8
  %v44 = load i64, ptr %r14, align 8
  ret i64 %v44
range_error:
  store i64 1, ptr %err, align 1
  ret i64 0
division_error:
  store i64 2, ptr %err, align 1
  ret i64 0
propagate:
  ret i64 0
}

define i64 @mx_count_pattern(ptr %mem, i64 %size, ptr %err, i64 %arg0, i64 %arg1, i64 %arg2, i64 %arg3) {
entry:
  %r0 = alloca i64, align 8
  %r1 = alloca i64, align 8
  %r2 = alloca i64, align 8
  %r3 = alloca i64, align 8
  %r4 = alloca i64, align 8
  %r5 = alloca i64, align 8
  %r6 = alloca i64, align 8
  %r7 = alloca i64, align 8
  %r8 = alloca i64, align 8
  %r9 = alloca i64, align 8
  %r10 = alloca i64, align 8
  %r11 = alloca i64, align 8
  %r12 = alloca i64, align 8
  %r13 = alloca i64, align 8
  %r14 = alloca i64, align 8
  %r15 = alloca i64, align 8
  %r16 = alloca i64, align 8
  %r17 = alloca i64, align 8
  %r18 = alloca i64, align 8
  %r19 = alloca i64, align 8
  %r20 = alloca i64, align 8
  %r21 = alloca i64, align 8
  %r22 = alloca i64, align 8
  %r23 = alloca i64, align 8
  %r24 = alloca i64, align 8
  %r25 = alloca i64, align 8
  %r26 = alloca i64, align 8
  %r27 = alloca i64, align 8
  %r28 = alloca i64, align 8
  %r29 = alloca i64, align 8
  %r30 = alloca i64, align 8
  %r31 = alloca i64, align 8
  %r32 = alloca i64, align 8
  %r33 = alloca i64, align 8
  store i64 %arg0, ptr %r0, align 8
  store i64 %arg1, ptr %r1, align 8
  store i64 %arg2, ptr %r2, align 8
  store i64 %arg3, ptr %r3, align 8
  store i64 0, ptr %r4, align 8
  %v0 = load i64, ptr %r3, align 8
  %v1 = load i64, ptr %r4, align 8
  %v2 = icmp eq i64 %v0, %v1
  %v3 = zext i1 %v2 to i64
  store i64 %v3, ptr %r5, align 8
  %v4 = load i64, ptr %r5, align 8
  %v5 = icmp eq i64 %v4, 0
  br i1 %v5, label %L0, label %v6
v6:
  store i64 0, ptr %r6, align 8
  %v7 = load i64, ptr %r6, align 8
  ret i64 %v7
L0:
  %v8 = load i64, ptr %r3, align 8
  %v9 = load i64, ptr %r1, align 8
  %v10 = icmp ugt i64 %v8, %v9
  %v11 = zext i1 %v10 to i64
  store i64 %v11, ptr %r7, align 8
  %v12 = load i64, ptr %r7, align 8
  %v13 = icmp eq i64 %v12, 0
  br i1 %v13, label %L1, label %v14
v14:
  store i64 0, ptr %r8, align 8
  %v15 = load i64, ptr %r8, align 8
  ret i64 %v15
L1:
  store i64 %size, ptr %r9, align 8
  %v16 = load i64, ptr %r0, align 8
  %v17 = load i64, ptr %r9, align 8
  %v18 = icmp ugt i64 %v16, %v17
  %v19 = zext i1 %v18 to i64
  store i64 %v19, ptr %r10, align 8
  %v20 = load i64, ptr %r10, align 8
  %v21 = icmp eq i64 %v20, 0
  br i1 %v21, label %L2, label %v22
v22:
  store i64 0, ptr %r11, align 8
  %v23 = load i64, ptr %r11, align 8
  ret i64 %v23
L2:
  store i64 %size, ptr %r12, align 8
  %v24 = load i64, ptr %r12, align 8
  %v25 = load i64, ptr %r0, align 8
  %v26 = sub i64 %v24, %v25
  store i64 %v26, ptr %r13, align 8
  %v27 = load i64, ptr %r1, align 8
  %v28 = load i64, ptr %r13, align 8
  %v29 = icmp ugt i64 %v27, %v28
  %v30 = zext i1 %v29 to i64
  store i64 %v30, ptr %r14, align 8
  %v31 = load i64, ptr %r14, align 8
  %v32 = icmp eq i64 %v31, 0
  br i1 %v32, label %L3, label %v33
v33:
  store i64 0, ptr %r15, align 8
  %v34 = load i64, ptr %r15, align 8
  ret i64 %v34
L3:
  store i64 %size, ptr %r16, align 8
  %v35 = load i64, ptr %r2, align 8
  %v36 = load i64, ptr %r16, align 8
  %v37 = icmp ugt i64 %v35, %v36
  %v38 = zext i1 %v37 to i64
  store i64 %v38, ptr %r17, align 8
  %v39 = load i64, ptr %r17, align 8
  %v40 = icmp eq i64 %v39, 0
  br i1 %v40, label %L4, label %v41
v41:
  store i64 0, ptr %r18, align 8
  %v42 = load i64, ptr %r18, align 8
  ret i64 %v42
L4:
  store i64 %size, ptr %r19, align 8
  %v43 = load i64, ptr %r19, align 8
  %v44 = load i64, ptr %r2, align 8
  %v45 = sub i64 %v43, %v44
  store i64 %v45, ptr %r20, align 8
  %v46 = load i64, ptr %r3, align 8
  %v47 = load i64, ptr %r20, align 8
  %v48 = icmp ugt i64 %v46, %v47
  %v49 = zext i1 %v48 to i64
  store i64 %v49, ptr %r21, align 8
  %v50 = load i64, ptr %r21, align 8
  %v51 = icmp eq i64 %v50, 0
  br i1 %v51, label %L5, label %v52
v52:
  store i64 0, ptr %r22, align 8
  %v53 = load i64, ptr %r22, align 8
  ret i64 %v53
L5:
  store i64 0, ptr %r23, align 8
  %v54 = load i64, ptr %r23, align 8
  store i64 %v54, ptr %r24, align 8
  store i64 0, ptr %r25, align 8
  %v55 = load i64, ptr %r25, align 8
  store i64 %v55, ptr %r26, align 8
  br label %L6
L6:
  %v56 = load i64, ptr %r1, align 8
  %v57 = load i64, ptr %r3, align 8
  %v58 = sub i64 %v56, %v57
  store i64 %v58, ptr %r27, align 8
  %v59 = load i64, ptr %r24, align 8
  %v60 = load i64, ptr %r27, align 8
  %v61 = icmp ule i64 %v59, %v60
  %v62 = zext i1 %v61 to i64
  store i64 %v62, ptr %r28, align 8
  %v63 = load i64, ptr %r28, align 8
  %v64 = icmp eq i64 %v63, 0
  br i1 %v64, label %L7, label %v65
v65:
  %v66 = load i64, ptr %r0, align 8
  %v67 = load i64, ptr %r24, align 8
  %v68 = add i64 %v66, %v67
  store i64 %v68, ptr %r29, align 8
  %v69 = load i64, ptr %r29, align 8
  %v70 = load i64, ptr %r2, align 8
  %v71 = load i64, ptr %r3, align 8
  %v72 = call i64 @mx_equal_at(ptr %mem, i64 %size, ptr %err, i64 %v69, i64 %v70, i64 %v71)
  %v73 = load i64, ptr %err, align 1
  %v74 = icmp ne i64 %v73, 0
  br i1 %v74, label %propagate, label %v75
v75:
  store i64 %v72, ptr %r30, align 8
  %v76 = load i64, ptr %r26, align 8
  %v77 = load i64, ptr %r30, align 8
  %v78 = add i64 %v76, %v77
  store i64 %v78, ptr %r31, align 8
  %v79 = load i64, ptr %r31, align 8
  store i64 %v79, ptr %r26, align 8
  store i64 1, ptr %r32, align 8
  %v80 = load i64, ptr %r24, align 8
  %v81 = load i64, ptr %r32, align 8
  %v82 = add i64 %v80, %v81
  store i64 %v82, ptr %r33, align 8
  %v83 = load i64, ptr %r33, align 8
  store i64 %v83, ptr %r24, align 8
  br label %L6
L7:
  %v84 = load i64, ptr %r26, align 8
  ret i64 %v84
range_error:
  store i64 1, ptr %err, align 1
  ret i64 0
division_error:
  store i64 2, ptr %err, align 1
  ret i64 0
propagate:
  ret i64 0
}

define i64 @mx_difference(ptr %mem, i64 %size, ptr %err, i64 %arg0, i64 %arg1, i64 %arg2, i64 %arg3) {
entry:
  %r0 = alloca i64, align 8
  %r1 = alloca i64, align 8
  %r2 = alloca i64, align 8
  %r3 = alloca i64, align 8
  %r4 = alloca i64, align 8
  %r5 = alloca i64, align 8
  %r6 = alloca i64, align 8
  %r7 = alloca i64, align 8
  %r8 = alloca i64, align 8
  %r9 = alloca i64, align 8
  %r10 = alloca i64, align 8
  %r11 = alloca i64, align 8
  %r12 = alloca i64, align 8
  %r13 = alloca i64, align 8
  %r14 = alloca i64, align 8
  %r15 = alloca i64, align 8
  %r16 = alloca i64, align 8
  %r17 = alloca i64, align 8
  %r18 = alloca i64, align 8
  %r19 = alloca i64, align 8
  %r20 = alloca i64, align 8
  %r21 = alloca i64, align 8
  store i64 %arg0, ptr %r0, align 8
  store i64 %arg1, ptr %r1, align 8
  store i64 %arg2, ptr %r2, align 8
  store i64 %arg3, ptr %r3, align 8
  %v0 = load i64, ptr %r1, align 8
  store i64 %v0, ptr %r4, align 8
  store i64 0, ptr %r5, align 8
  %v1 = load i64, ptr %r5, align 8
  store i64 %v1, ptr %r6, align 8
  %v2 = load i64, ptr %r1, align 8
  %v3 = load i64, ptr %r3, align 8
  %v4 = icmp ugt i64 %v2, %v3
  %v5 = zext i1 %v4 to i64
  store i64 %v5, ptr %r7, align 8
  %v6 = load i64, ptr %r7, align 8
  %v7 = icmp eq i64 %v6, 0
  br i1 %v7, label %L0, label %v8
v8:
  %v9 = load i64, ptr %r3, align 8
  store i64 %v9, ptr %r4, align 8
  %v10 = load i64, ptr %r1, align 8
  %v11 = load i64, ptr %r3, align 8
  %v12 = sub i64 %v10, %v11
  store i64 %v12, ptr %r8, align 8
  %v13 = load i64, ptr %r8, align 8
  store i64 %v13, ptr %r6, align 8
  br label %L1
L0:
  %v14 = load i64, ptr %r3, align 8
  %v15 = load i64, ptr %r1, align 8
  %v16 = sub i64 %v14, %v15
  store i64 %v16, ptr %r9, align 8
  %v17 = load i64, ptr %r9, align 8
  store i64 %v17, ptr %r6, align 8
  br label %L1
L1:
  store i64 0, ptr %r10, align 8
  %v18 = load i64, ptr %r10, align 8
  store i64 %v18, ptr %r11, align 8
  br label %L2
L2:
  %v19 = load i64, ptr %r11, align 8
  %v20 = load i64, ptr %r4, align 8
  %v21 = icmp ult i64 %v19, %v20
  %v22 = zext i1 %v21 to i64
  store i64 %v22, ptr %r12, align 8
  %v23 = load i64, ptr %r12, align 8
  %v24 = icmp eq i64 %v23, 0
  br i1 %v24, label %L3, label %v25
v25:
  %v26 = load i64, ptr %r0, align 8
  %v27 = load i64, ptr %r11, align 8
  %v28 = add i64 %v26, %v27
  store i64 %v28, ptr %r13, align 8
  %v29 = load i64, ptr %r13, align 8
  %v30 = icmp ugt i64 %v29, %size
  %v31 = sub i64 %size, %v29
  %v32 = icmp ugt i64 1, %v31
  br i1 %v30, label %range_error, label %v33, !prof !0
v33:
  br i1 %v32, label %range_error, label %v34, !prof !0
v34:
  %v35 = getelementptr i8, ptr %mem, i64 %v29
  %v36 = load i8, ptr %v35, align 1
  %v37 = zext i8 %v36 to i64
  store i64 %v37, ptr %r14, align 8
  %v38 = load i64, ptr %r2, align 8
  %v39 = load i64, ptr %r11, align 8
  %v40 = add i64 %v38, %v39
  store i64 %v40, ptr %r15, align 8
  %v41 = load i64, ptr %r15, align 8
  %v42 = icmp ugt i64 %v41, %size
  %v43 = sub i64 %size, %v41
  %v44 = icmp ugt i64 1, %v43
  br i1 %v42, label %range_error, label %v45, !prof !0
v45:
  br i1 %v44, label %range_error, label %v46, !prof !0
v46:
  %v47 = getelementptr i8, ptr %mem, i64 %v41
  %v48 = load i8, ptr %v47, align 1
  %v49 = zext i8 %v48 to i64
  store i64 %v49, ptr %r16, align 8
  %v50 = load i64, ptr %r14, align 8
  %v51 = load i64, ptr %r16, align 8
  %v52 = icmp ne i64 %v50, %v51
  %v53 = zext i1 %v52 to i64
  store i64 %v53, ptr %r17, align 8
  %v54 = load i64, ptr %r17, align 8
  %v55 = icmp eq i64 %v54, 0
  br i1 %v55, label %L4, label %v56
v56:
  store i64 1, ptr %r18, align 8
  %v57 = load i64, ptr %r6, align 8
  %v58 = load i64, ptr %r18, align 8
  %v59 = add i64 %v57, %v58
  store i64 %v59, ptr %r19, align 8
  %v60 = load i64, ptr %r19, align 8
  store i64 %v60, ptr %r6, align 8
  br label %L4
L4:
  store i64 1, ptr %r20, align 8
  %v61 = load i64, ptr %r11, align 8
  %v62 = load i64, ptr %r20, align 8
  %v63 = add i64 %v61, %v62
  store i64 %v63, ptr %r21, align 8
  %v64 = load i64, ptr %r21, align 8
  store i64 %v64, ptr %r11, align 8
  br label %L2
L3:
  %v65 = load i64, ptr %r6, align 8
  ret i64 %v65
range_error:
  store i64 1, ptr %err, align 1
  ret i64 0
division_error:
  store i64 2, ptr %err, align 1
  ret i64 0
propagate:
  ret i64 0
}

define i64 @mx_replace_equal(ptr %mem, i64 %size, ptr %err, i64 %arg0, i64 %arg1, i64 %arg2, i64 %arg3, i64 %arg4) {
entry:
  %r0 = alloca i64, align 8
  %r1 = alloca i64, align 8
  %r2 = alloca i64, align 8
  %r3 = alloca i64, align 8
  %r4 = alloca i64, align 8
  %r5 = alloca i64, align 8
  %r6 = alloca i64, align 8
  %r7 = alloca i64, align 8
  %r8 = alloca i64, align 8
  %r9 = alloca i64, align 8
  %r10 = alloca i64, align 8
  %r11 = alloca i64, align 8
  %r12 = alloca i64, align 8
  %r13 = alloca i64, align 8
  %r14 = alloca i64, align 8
  %r15 = alloca i64, align 8
  %r16 = alloca i64, align 8
  %r17 = alloca i64, align 8
  %r18 = alloca i64, align 8
  %r19 = alloca i64, align 8
  %r20 = alloca i64, align 8
  %r21 = alloca i64, align 8
  %r22 = alloca i64, align 8
  %r23 = alloca i64, align 8
  %r24 = alloca i64, align 8
  %r25 = alloca i64, align 8
  store i64 %arg0, ptr %r0, align 8
  store i64 %arg1, ptr %r1, align 8
  store i64 %arg2, ptr %r2, align 8
  store i64 %arg3, ptr %r3, align 8
  store i64 %arg4, ptr %r4, align 8
  store i64 0, ptr %r5, align 8
  %v0 = load i64, ptr %r4, align 8
  %v1 = load i64, ptr %r5, align 8
  %v2 = icmp eq i64 %v0, %v1
  %v3 = zext i1 %v2 to i64
  store i64 %v3, ptr %r6, align 8
  %v4 = load i64, ptr %r6, align 8
  %v5 = icmp eq i64 %v4, 0
  br i1 %v5, label %L0, label %v6
v6:
  store i64 0, ptr %r7, align 8
  %v7 = load i64, ptr %r7, align 8
  ret i64 %v7
L0:
  %v8 = load i64, ptr %r4, align 8
  %v9 = load i64, ptr %r1, align 8
  %v10 = icmp ugt i64 %v8, %v9
  %v11 = zext i1 %v10 to i64
  store i64 %v11, ptr %r8, align 8
  %v12 = load i64, ptr %r8, align 8
  %v13 = icmp eq i64 %v12, 0
  br i1 %v13, label %L1, label %v14
v14:
  store i64 0, ptr %r9, align 8
  %v15 = load i64, ptr %r9, align 8
  ret i64 %v15
L1:
  store i64 0, ptr %r10, align 8
  %v16 = load i64, ptr %r10, align 8
  store i64 %v16, ptr %r11, align 8
  store i64 0, ptr %r12, align 8
  %v17 = load i64, ptr %r12, align 8
  store i64 %v17, ptr %r13, align 8
  br label %L2
L2:
  %v18 = load i64, ptr %r1, align 8
  %v19 = load i64, ptr %r4, align 8
  %v20 = sub i64 %v18, %v19
  store i64 %v20, ptr %r14, align 8
  %v21 = load i64, ptr %r11, align 8
  %v22 = load i64, ptr %r14, align 8
  %v23 = icmp ule i64 %v21, %v22
  %v24 = zext i1 %v23 to i64
  store i64 %v24, ptr %r15, align 8
  %v25 = load i64, ptr %r15, align 8
  %v26 = icmp eq i64 %v25, 0
  br i1 %v26, label %L3, label %v27
v27:
  %v28 = load i64, ptr %r0, align 8
  %v29 = load i64, ptr %r11, align 8
  %v30 = add i64 %v28, %v29
  store i64 %v30, ptr %r16, align 8
  %v31 = load i64, ptr %r16, align 8
  %v32 = load i64, ptr %r2, align 8
  %v33 = load i64, ptr %r4, align 8
  %v34 = call i64 @mx_equal_at(ptr %mem, i64 %size, ptr %err, i64 %v31, i64 %v32, i64 %v33)
  %v35 = load i64, ptr %err, align 1
  %v36 = icmp ne i64 %v35, 0
  br i1 %v36, label %propagate, label %v37
v37:
  store i64 %v34, ptr %r17, align 8
  store i64 1, ptr %r18, align 8
  %v38 = load i64, ptr %r17, align 8
  %v39 = load i64, ptr %r18, align 8
  %v40 = icmp eq i64 %v38, %v39
  %v41 = zext i1 %v40 to i64
  store i64 %v41, ptr %r19, align 8
  %v42 = load i64, ptr %r19, align 8
  %v43 = icmp eq i64 %v42, 0
  br i1 %v43, label %L4, label %v44
v44:
  %v45 = load i64, ptr %r0, align 8
  %v46 = load i64, ptr %r11, align 8
  %v47 = add i64 %v45, %v46
  store i64 %v47, ptr %r20, align 8
  %v48 = load i64, ptr %r20, align 8
  %v49 = load i64, ptr %r3, align 8
  %v50 = load i64, ptr %r4, align 8
  %v51 = icmp ugt i64 %v48, %size
  %v52 = sub i64 %size, %v48
  %v53 = icmp ugt i64 %v50, %v52
  br i1 %v51, label %range_error, label %v54, !prof !0
v54:
  br i1 %v53, label %range_error, label %v55, !prof !0
v55:
  %v56 = getelementptr i8, ptr %mem, i64 %v48
  %v57 = icmp ugt i64 %v49, %size
  %v58 = sub i64 %size, %v49
  %v59 = icmp ugt i64 %v50, %v58
  br i1 %v57, label %range_error, label %v60, !prof !0
v60:
  br i1 %v59, label %range_error, label %v61, !prof !0
v61:
  %v62 = getelementptr i8, ptr %mem, i64 %v49
  call void @llvm.memmove.p0.p0.i64(ptr %v56, ptr %v62, i64 %v50, i1 false)
  %v63 = load i64, ptr %r11, align 8
  %v64 = load i64, ptr %r4, align 8
  %v65 = add i64 %v63, %v64
  store i64 %v65, ptr %r21, align 8
  %v66 = load i64, ptr %r21, align 8
  store i64 %v66, ptr %r11, align 8
  store i64 1, ptr %r22, align 8
  %v67 = load i64, ptr %r13, align 8
  %v68 = load i64, ptr %r22, align 8
  %v69 = add i64 %v67, %v68
  store i64 %v69, ptr %r23, align 8
  %v70 = load i64, ptr %r23, align 8
  store i64 %v70, ptr %r13, align 8
  br label %L5
L4:
  store i64 1, ptr %r24, align 8
  %v71 = load i64, ptr %r11, align 8
  %v72 = load i64, ptr %r24, align 8
  %v73 = add i64 %v71, %v72
  store i64 %v73, ptr %r25, align 8
  %v74 = load i64, ptr %r25, align 8
  store i64 %v74, ptr %r11, align 8
  br label %L5
L5:
  br label %L2
L3:
  %v75 = load i64, ptr %r13, align 8
  ret i64 %v75
range_error:
  store i64 1, ptr %err, align 1
  ret i64 0
division_error:
  store i64 2, ptr %err, align 1
  ret i64 0
propagate:
  ret i64 0
}

!0 = !{!"branch_weights", i32 1, i32 10000}
