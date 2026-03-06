package com.bnt.bcp.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import lombok.*;

@Entity
@Setter
@Getter
@ToString
@NoArgsConstructor
@AllArgsConstructor
@Table(name = "holiday")
public class HolidayCalender extends BaseEntity {

    private static final long serialVersionUID = 1L;

    @Column(name = "country_id")
    private Integer countryId;

    @Column(name = "cutt_off_time")
    private String cuttOffTime;

    @Column(name = "holiday_list")
    private String holidayList;

    @Column(name = "year")
    private Integer year;

}
